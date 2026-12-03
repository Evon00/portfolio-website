package com.jh.backend.common.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.Set;

// 저장 폴더 및 허용 확장자
@Getter
@AllArgsConstructor
public enum StorageFolder {
    PROFILE("profile", Set.of(MediaExt.JPG, MediaExt.PNG, MediaExt.GIF, MediaExt.WEBP)),
    SKILL("skill", Set.of(MediaExt.JPG, MediaExt.PNG, MediaExt.GIF, MediaExt.WEBP, MediaExt.SVG)),
    POST("post", Set.of(MediaExt.JPG, MediaExt.PNG, MediaExt.GIF, MediaExt.WEBP)),
    // 게시글 썸네일 (서버에서 생성, JPEG 또는 투명 배경이면 PNG)
    POST_THUMBNAIL("post/thumbnail", Set.of(MediaExt.JPG, MediaExt.PNG)),
    PROJECT("project", Set.of(MediaExt.JPG, MediaExt.PNG, MediaExt.GIF, MediaExt.WEBP));

    private final String path;
    private final Set<MediaExt> allowedExts;
}
