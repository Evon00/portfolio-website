import Image from "next/image";
import { ImagePlaceholder } from "@/shared/components/image-placeholder";
import { cn } from "@/shared/utils";

// 게시글 썸네일. 이미지가 없으면 Image Placeholder(게시글=머스타드)로 바꾼다.
// 썸네일은 본문 첫 이미지 원본을 칸 비율에 맞게 잘라 채운다(object-cover). Next는 sizes(칸 너비)만 보고
// 받을 크기를 고르므로, 칸보다 가로로 긴 이미지는 늘어나 흐려진다. 그래서 부르는 쪽 sizes를 칸 너비의 약 1.5배
// (정사각형은 약 2.8배)로 넉넉히 준다.
type PostThumbnailProps = {
  src: string | null;
  ratio: "16:10" | "1:1";
  sizes: string;
  className?: string;
};

export function PostThumbnail(props: PostThumbnailProps) {
  const { src, ratio, sizes, className } = props;
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-background-05",
        ratio === "16:10" ? "aspect-[16/10]" : "aspect-square",
        className,
      )}
    >
      {src ? (
        <Image src={src} alt="" fill sizes={sizes} className="object-cover" />
      ) : (
        <ImagePlaceholder purpose="post" ratio={ratio} className="absolute inset-0 rounded-[inherit]" />
      )}
    </div>
  );
}
