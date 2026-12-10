import type { Metadata } from "next";

// 배포 주소 · 사이트 이름. canonical · Open Graph · sitemap의 절대 주소가 이 값에서 나온다.
export const SITE_URL = "https://evon00.dev";
export const SITE_NAME = "유재혁.log";
export const SITE_DESCRIPTION = "백엔드 개발자 유재혁의 포트폴리오와 개발 블로그";
// 미리보기 이미지가 따로 없는 화면(메인 · 목록 등)의 기본 이미지. 메인 히어로 캐릭터(1200×630).
const DEFAULT_OG_IMAGE = "/images/og-main.jpg";

type PageMetadataInput = {
  /** 탭 제목. 비우면 사이트 이름만 쓴다(메인). */
  title?: string;
  description?: string;
  /** canonical · og:url이 될 경로. 예: /blog/my-post */
  path: string;
  /** 링크 미리보기 이미지(게시글 썸네일, 프로젝트 첫 이미지). 없으면 기본 이미지를 쓴다. */
  image?: string | null;
  /** 게시글이면 article과 작성일 */
  article?: { publishedTime: string };
};

// Next는 자식의 openGraph · twitter가 부모 값을 통째로 덮으므로, 공개 화면마다 여기서 한 번에 만든다.
export function pageMetadata({
  title,
  description = SITE_DESCRIPTION,
  path,
  image,
  article,
}: PageMetadataInput): Metadata {
  const images = [image || DEFAULT_OG_IMAGE];
  return {
    ...(title && { title }),
    description,
    alternates: { canonical: path },
    openGraph: {
      siteName: SITE_NAME,
      locale: "ko_KR",
      title: title ?? SITE_NAME,
      description,
      url: path,
      images,
      ...(article ? { type: "article", publishedTime: article.publishedTime } : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title: title ?? SITE_NAME, description, images },
  };
}
