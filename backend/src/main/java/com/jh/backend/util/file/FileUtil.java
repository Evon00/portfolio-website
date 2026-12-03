package com.jh.backend.util.file;

import com.jh.backend.common.enums.MediaExt;
import com.jh.backend.common.enums.StorageFolder;
import com.jh.backend.common.properties.S3Properties;
import com.jh.backend.exception.CustomException;
import com.jh.backend.exception.ExceptionCode;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.coobird.thumbnailator.Thumbnails;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Iterator;
import java.util.Locale;
import java.util.UUID;

/*
AWS S3 파일 관리
- Key : {dev, prod}/{폴더}/{UUID}.{확장자}
- 트랜잭션 안에서 업로드 : 롤백되면 업로드한 파일 삭제
- 트랜잭션 안에서 삭제 : 커밋된 이후에 삭제
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class FileUtil {

    private static final int MAX_ORIGINAL_NAME = 200;
    private static final long MAX_THUMBNAIL_SOURCE_PIXELS = 24_000_000L;
    private static final float THUMBNAIL_JPEG_QUALITY = 0.85f;

    private final S3Client s3Client;
    private final S3Properties s3Properties;
    private final ImageValidator imageValidator;

    // WebP 등 ImageIO 플러그인 등록 (실행 jar의 클래스로더에서도 찾도록)
    @PostConstruct
    void registerImagePlugins() {
        ImageIO.scanForPlugins();
    }

    // 이미지 업로드
    public UploadedFile upload(MultipartFile file, StorageFolder folder) {
        MediaExt ext = imageValidator.validate(file, folder.getAllowedExts());
        String s3Key = createKey(folder, ext);

        try {
            s3Client.putObject(request -> request
                    .bucket(s3Properties.bucket())
                    .key(s3Key)
                    .contentType(ext.getContentType())
                    .cacheControl("public, max-age=31536000, immutable"), RequestBody.fromBytes(file.getBytes()));
        } catch (SdkException ex) {
            log.error("S3 업로드 실패 - key = {}", s3Key, ex);
            throw new CustomException(ExceptionCode.API_BAD_GATEWAY);
        } catch (IOException ex) {
            log.error("파일 읽기 실패 - key = {}", s3Key, ex);
            throw new CustomException(ExceptionCode.FILE_UPLOAD_FAIL);
        }

        deleteOnRollback(s3Key);
        return new UploadedFile(toOriginalName(file), s3Key, formatFileSize(file.getSize()), ext);
    }

    // 썸네일 생성 (스토리지의 원본 이미지를 비율 유지 축소 후 업로드, 실패하면 null)
    //      -> 썸네일 때문에 요청이 실패하지 않도록 예외를 던지지 않고 null 반환 (호출하는 쪽에서 원본 사용)
    public String createThumbnail(String sourceKey, StorageFolder folder, int boxWidth, int boxHeight) {

        // 1. 원본 다운로드 (S3 getObject)
        //      exc. 다운로드 실패시 null 반환 (log.warn)
        byte[] source;
        try {
            source = s3Client.getObjectAsBytes(request -> request.bucket(s3Properties.bucket()).key(sourceKey)).asByteArray();
        } catch (Exception ex) {
            log.warn("썸네일 원본 다운로드 실패 - key = {}", sourceKey, ex);
            return null;
        }

        // 2. 이미지 크기 확인 후 읽기 (ImageIO)
        //      -> WebP는 TwelveMonkeys 플러그인으로 읽음, GIF는 첫 장면
        //      -> 디코딩 전에 크기만 먼저 읽어 픽셀 수가 MAX_THUMBNAIL_SOURCE_PIXELS(2,400만)를 넘으면 읽지 않음 (메모리 보호, 운영 Xmx 512m)
        //      exc. 읽을 수 없는 형식이거나 너무 크면 null 반환 (log.warn)
        BufferedImage image = readImage(source, sourceKey);
        if (image == null) return null;

        // 3. 축소 비율 계산
        //      -> boxWidth x boxHeight 칸을 덮는 크기 : max(boxWidth / 너비, boxHeight / 높이)
        //      -> 1보다 크면 1 (원본보다 키우지 않음)
        //      -> 예) 2400x1600, 1560x878 칸 → 0.65 → 1560x1040 / 1762x191 → 1 → 원본 크기
        double scale = Math.min(1.0, Math.max(
                (double) boxWidth / image.getWidth(), (double) boxHeight / image.getHeight()));

        // 4. 출력 형식 결정
        //      -> 투명한 픽셀이 하나라도 있으면 PNG
        //      -> 없으면 JPEG (품질 0.85, RGB로 변환해 색 깨짐 방지)
        boolean transparent = hasTransparentPixel(image);
        MediaExt ext = transparent ? MediaExt.PNG : MediaExt.JPG;

        // 5. 축소 후 업로드 (Thumbnailator)
        //      -> key : {dev,prod}/{folder}/{원본 파일명(UUID)}.{jpg|png} (원본에서 key가 정해짐)
        //      -> Content-Type, Cache-Control은 업로드와 동일
        //      -> 롤백시 업로드한 썸네일 삭제 (deleteOnRollback)
        //      exc. 업로드 실패시 null 반환 (log.warn)
        String s3Key = "%s/%s/%s.%s".formatted(s3Properties.folder(), folder.getPath(),
                StringUtils.stripFilenameExtension(StringUtils.getFilename(sourceKey)), ext.name().toLowerCase(Locale.ROOT));
        try {
            ByteArrayOutputStream output = new ByteArrayOutputStream();
            Thumbnails.Builder<BufferedImage> builder = Thumbnails.of(image).scale(scale);
            if (transparent) {
                builder.outputFormat("png");
            } else {
                builder.outputFormat("jpg").imageType(BufferedImage.TYPE_INT_RGB).outputQuality(THUMBNAIL_JPEG_QUALITY);
            }
            builder.toOutputStream(output);

            s3Client.putObject(request -> request
                    .bucket(s3Properties.bucket())
                    .key(s3Key)
                    .contentType(ext.getContentType())
                    .cacheControl("public, max-age=31536000, immutable"), RequestBody.fromBytes(output.toByteArray()));
        } catch (Exception ex) {
            log.warn("썸네일 생성 실패 - sourceKey = {}", sourceKey, ex);
            return null;
        }

        deleteOnRollback(s3Key);
        return s3Key;
    }

    // key가 해당 폴더의 파일인지 확인 ({dev,prod}/{folder}/ 로 시작)
    public boolean isInFolder(String s3Key, StorageFolder folder) {
        return s3Key != null && s3Key.startsWith(s3Properties.folder() + "/" + folder.getPath() + "/");
    }

    // 파일 삭제 (실패해도 요청은 성공 처리)
    public void delete(String s3Key) {
        if (!StringUtils.hasText(s3Key)) return;

        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            deleteObject(s3Key);
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                deleteObject(s3Key);
            }
        });
    }

    // 공개 주소 생성
    public String toUrl(String s3Key) {
        return StringUtils.hasText(s3Key)
                ? StringUtils.trimTrailingCharacter(s3Properties.publicUrl(), '/') + "/" + s3Key
                : null;
    }

    private void deleteOnRollback(String s3Key) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) return;

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status == STATUS_ROLLED_BACK) {
                    deleteObject(s3Key);
                }
            }
        });
    }

    private void deleteObject(String s3Key) {
        try {
            s3Client.deleteObject(request -> request.bucket(s3Properties.bucket()).key(s3Key));
        } catch (Exception ex) {
            log.error("S3 삭제 실패 - key = {}", s3Key, ex);
        }
    }

    // 이미지 읽기 (디코딩 전에 크기를 확인해 너무 큰 이미지는 읽지 않음, 실패하면 null)
    private BufferedImage readImage(byte[] bytes, String s3Key) {
        try (ImageInputStream input = ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) {
                log.warn("썸네일 원본을 읽을 수 없는 형식 - key = {}", s3Key);
                return null;
            }
            ImageReader reader = readers.next();
            try {
                reader.setInput(input, true, true);
                long pixels = (long) reader.getWidth(0) * reader.getHeight(0);
                if (pixels > MAX_THUMBNAIL_SOURCE_PIXELS) {
                    log.warn("썸네일 원본이 너무 큼 - key = {}, pixels = {}", s3Key, pixels);
                    return null;
                }
                return reader.read(0);
            } finally {
                reader.dispose();
            }
        } catch (Exception ex) {
            log.warn("썸네일 원본 읽기 실패 - key = {}", s3Key, ex);
            return null;
        }
    }

    // 투명한 픽셀이 있는지 확인
    private boolean hasTransparentPixel(BufferedImage image) {
        if (!image.getColorModel().hasAlpha()) return false;
        for (int y = 0; y < image.getHeight(); y++) {
            for (int x = 0; x < image.getWidth(); x++) {
                if ((image.getRGB(x, y) >>> 24) < 0xFF) return true;
            }
        }
        return false;
    }

    private String createKey(StorageFolder folder, MediaExt ext) {
        return "%s/%s/%s.%s".formatted(s3Properties.folder(), folder.getPath(), UUID.randomUUID(), ext.name().toLowerCase(Locale.ROOT));
    }

    // 경로와 제어 문자를 제거하고, 길면 확장자가 남도록 뒷부분을 사용
    private String toOriginalName(MultipartFile file) {
        String name = StringUtils.getFilename(StringUtils.cleanPath(file.getOriginalFilename())).replaceAll("\\p{Cntrl}", "");
        return name.length() <= MAX_ORIGINAL_NAME ? name : name.substring(name.length() - MAX_ORIGINAL_NAME);
    }

    // 파일 크기 표기 (예: 9.4MB)
    private String formatFileSize(long bytes) {
        if (bytes < 1024) return bytes + "B";
        if (bytes < 1024 * 1024) return String.format(Locale.ROOT, "%.1fKB", bytes / 1024.0);
        return String.format(Locale.ROOT, "%.1fMB", bytes / (1024.0 * 1024.0));
    }
}
