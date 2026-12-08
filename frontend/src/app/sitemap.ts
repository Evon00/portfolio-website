import type { MetadataRoute } from "next";
import { getPostPage } from "@/shared/_controllers/post/index.server";
import { getProjects } from "@/shared/_controllers/project/index.server";
import { SITE_URL } from "@/shared/libs/seo";

// 요청마다 Spring에서 글·프로젝트 목록을 받아 만든다(빌드 때 Spring을 부르지 않게, 새 글이 바로 들어가게).
export const dynamic = "force-dynamic";

// Spring 목록 한 쪽 최대 크기
const POST_PAGE_SIZE = 50;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, projects] = await Promise.all([getAllPosts(), getProjects()]);
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/projects` },
    { url: `${SITE_URL}/blog` },
    ...projects.map((project) => ({ url: `${SITE_URL}/projects/${project.slug}` })),
    ...posts.map((post) => ({ url: `${SITE_URL}/blog/${post.slug}`, lastModified: post.publishedAt })),
  ];
}

async function getAllPosts() {
  const filters = { keyword: "", scope: "title", sort: "latest", size: POST_PAGE_SIZE } as const;
  const first = await getPostPage({ ...filters, page: 1 });
  const rest = await Promise.all(
    Array.from({ length: first.totalPages - 1 }, (_, i) => getPostPage({ ...filters, page: i + 2 })),
  );
  return [first, ...rest].flatMap((page) => page.items);
}
