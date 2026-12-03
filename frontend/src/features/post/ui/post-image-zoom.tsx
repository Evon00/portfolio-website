"use client";

import { type MouseEvent, type ReactNode, useRef, useState } from "react";
import { GalleryLightbox } from "@/features/project/ui/gallery-lightbox";
import type { GalleryImage } from "@/features/project/ui/gallery";

// 블로그 상세의 표지·본문 이미지를 누르면 프로젝트와 같은 크게 보기(Gallery Lightbox)를 연다.
// 글 안의 이미지를 순서대로 모아 좌우로 넘겨 볼 수 있다. 링크로 감싼 이미지(figure 밖)는 링크가 우선이라 제외한다.
// 표지는 next/image가 줄인 주소를 쓰므로 원본 주소를 data-zoom-src로 받는다.
const ZOOMABLE = "img[data-zoom-src], .prose figure > img";

function toGalleryImage(img: HTMLImageElement): GalleryImage {
  const caption = img.parentElement?.querySelector("figcaption")?.textContent || img.alt || null;
  return { url: img.dataset.zoomSrc ?? img.src, caption };
}

export function PostImageZoom({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target;
    if (!(target instanceof HTMLImageElement) || !target.matches(ZOOMABLE) || !ref.current) return;
    const nodes = [...ref.current.querySelectorAll<HTMLImageElement>(ZOOMABLE)];
    setImages(nodes.map(toGalleryImage));
    setIndex(nodes.indexOf(target));
    setOpen(true);
  }

  return (
    <>
      <div
        ref={ref}
        onClick={handleClick}
        className="[&_.prose_figure>img]:cursor-zoom-in [&_img[data-zoom-src]]:cursor-zoom-in"
      >
        {children}
      </div>
      <GalleryLightbox
        images={images}
        open={open}
        index={index}
        onIndexChange={setIndex}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
