import { cache } from "react";
import { isApiError } from "@/shared/libs/api";
import { renderMarkdown } from "@/shared/libs/markdown/render";
import { findAllPosts, findPostBySlug } from "./post.service";
import { type PostListFilters, toPostCardView, toPostDetailView, toPostListQuery, toPostPage } from "./post.types";

// 공개 화면이 읽는 게시글. 캐시 없이 요청마다 Spring에서 받아 화면용으로 바꾼다(설계 문서 6절).

/** 블로그 목록 한 쪽(검색 · 정렬 · 페이지는 Spring). */
export async function getPostPage(filters: PostListFilters) {
  return toPostPage(await findAllPosts(toPostListQuery(filters)), toPostCardView);
}

/** 최신 글 n개(메인 블로그 섹션). 최대 50개(Spring 페이지 크기 상한). */
export async function getLatestPosts(size: number) {
  return (await getPostPage({ keyword: "", scope: "title", sort: "latest", page: 1, size })).items;
}

/** 상세 + 렌더링된 본문 HTML. 커버로 쓴 첫 이미지는 본문에서 뺀다. 조회수는 화면이 따로 올린다(ViewCount).
 * 같은 요청 안에서 여러 번 불러도(generateMetadata · 화면) Spring은 한 번만 부르도록 cache()로 묶는다. 요청 사이에는 저장하지 않는다. */
export const getPostDetail = cache(async (slug: string) => {
  // 없는 글은 404로 오고, 화면(notFound)이 쓰도록 여기 한 곳에서만 null로 바꾼다.
  const found = await findPostBySlug({ postSlug: slug }).catch((error: unknown) => {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  });
  if (!found) return null;
  const post = toPostDetailView(found);
  const html = await renderMarkdown(post.content, { omitLeadingImage: Boolean(post.thumbnailUrl) });
  return { post, html };
});
