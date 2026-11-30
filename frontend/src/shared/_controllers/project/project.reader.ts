import { cache } from "react";
import { isApiError } from "@/shared/libs/api";
import { renderMarkdown } from "@/shared/libs/markdown/render";
import { findAllProjects, findProjectBySlug } from "./project.service";
import { PROJECT_LIST_SIZE, toProjectCardView, toProjectDetailView } from "./project.types";

// 공개 화면이 읽는 프로젝트. 캐시 없이 요청마다 Spring에서 받아 화면용으로 바꾼다(설계 문서 6절).

/** 프로젝트 목록·메인 캐러셀이 쓰는 전체 목록(노출 순서대로) */
export async function getProjects() {
  const page = await findAllProjects({ pageNumber: 0, pageSize: PROJECT_LIST_SIZE });
  return page.content.map(toProjectCardView);
}

/** 상세 + 렌더링된 본문 HTML.
 * 같은 요청 안에서 여러 번 불러도(generateMetadata · 화면) Spring은 한 번만 부르도록 cache()로 묶는다. 요청 사이에는 저장하지 않는다. */
export const getProjectDetail = cache(async (slug: string) => {
  // 없는 프로젝트는 404로 오고, 화면(notFound)이 쓰도록 여기 한 곳에서만 null로 바꾼다.
  const project = await findProjectBySlug({ projectSlug: slug }).catch((error: unknown) => {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  });
  if (!project) return null;
  const html = await renderMarkdown(project.projectContent);
  return { project: toProjectDetailView(project), html };
});
