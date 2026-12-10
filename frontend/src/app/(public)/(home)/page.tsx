import type { Metadata } from "next";
import { getLatestPosts } from "@/shared/_controllers/post/index.server";
import { BlogCardFeatured, BlogCardItem } from "@/features/post/ui/blog-cards";
import { getProfile } from "@/shared/_controllers/profile/index.server";
import { getProjects } from "@/shared/_controllers/project/index.server";
import { FEATURED_PROJECT_COUNT } from "@/shared/_controllers/project";
import { FeaturedProjectsCarousel } from "@/features/project/ui/featured-projects-carousel";
import { pickProjectCardStyles } from "@/features/project/ui/project-card";
import { Container } from "@/shared/components/container";
import { TextLink } from "@/shared/components/text-link";
import { SectionTitle } from "@/shared/components/title";
import { cn } from "@/shared/utils";
import { HeroSection } from "@/app/(public)/_components/hero-section";
import { SectionError } from "@/app/(public)/_components/section-error";
import { pageMetadata } from "@/shared/libs/seo";

export const metadata: Metadata = pageMetadata({ path: "/" });

// 메인: 히어로 · 주요 프로젝트 캐러셀 · 블로그. 요청마다 Spring에서 받아 그린다(설계 문서 6절).
export default async function HomePage() {
  const profile = await getProfile();
  return (
    <>
      <HeroSection profile={profile} />
      <Container as="section" className="pt-10 pb-fluid-96-120">
        <FeaturedProjects />
      </Container>
      <Container as="section" className="pt-10 pb-fluid-128-200">
        <LatestPosts />
      </Container>
    </>
  );
}

async function FeaturedProjects() {
  let projects;
  try {
    // 메인 주요 프로젝트 = 노출 순서 상위 N개
    projects = (await getProjects()).slice(0, FEATURED_PROJECT_COUNT);
  } catch {
    return (
      <div className="flex flex-col gap-10">
        <SectionHeading title="주요 프로젝트" href="/projects" linkLabel="전체 프로젝트 보기 →" />
        <SectionError title="주요 프로젝트를 불러오지 못했어요" />
      </div>
    );
  }
  return <FeaturedProjectsCarousel projects={projects} styles={pickProjectCardStyles(projects)} />;
}

async function LatestPosts() {
  let posts;
  try {
    posts = await getLatestPosts(4);
  } catch {
    return (
      <div className="flex flex-col gap-10">
        <SectionHeading title="블로그" tape="sage" href="/blog" linkLabel="블로그 전체 보기 →" />
        <SectionError title="블로그 글을 불러오지 못했어요" />
      </div>
    );
  }

  const [featured, ...rest] = posts;
  return (
    <div className="flex flex-col">
      <SectionHeading title="블로그" tape="sage" href="/blog" linkLabel="블로그 전체 보기 →" />
      {featured && (
        // 1024 이상은 큰 카드(520) + 오른쪽 목록(간격 56). 오른쪽은 1280 이상 3개, 그 아래는 2개.
        <div className="mt-24 flex flex-col gap-fluid-40-56 lg:flex-row">
          <BlogCardFeatured post={featured} className="lg:w-[520px] lg:shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-10 lg:justify-between">
            {rest.map((post, i) => (
              <BlogCardItem key={post.slug} post={post} className={cn(i === 2 && "hidden xl:flex")} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

type SectionHeadingProps = { title: string; tape?: "lilac" | "sage"; href: string; linkLabel: string };

function SectionHeading(props: SectionHeadingProps) {
  const { title, tape, href, linkLabel } = props;
  return (
    <div className="flex flex-col items-start gap-3 md:flex-row md:items-end md:justify-between">
      <SectionTitle tape={tape}>{title}</SectionTitle>
      <TextLink href={href}>{linkLabel}</TextLink>
    </div>
  );
}
