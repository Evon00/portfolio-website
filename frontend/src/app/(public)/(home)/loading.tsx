"use client";

import { Button } from "@/shared/components/button";
import { CarouselArrow, CarouselDots } from "@/shared/components/carousel-controls";
import { Container } from "@/shared/components/container";
import { PaperAsset } from "@/shared/components/paper/paper-asset";
import { Skeleton } from "@/shared/components/skeleton";
import { TextLink } from "@/shared/components/text-link";
import { SectionTitle } from "@/shared/components/title";

// Figma 메인 · 스켈레톤 · 1920. 배치는 page.tsx · hero-section.tsx · featured-projects-carousel.tsx와 같고, 데이터 자리만 Skeleton이다.
// 화살표·점은 모양만 보이고 누를 수 없다(inert). 점에 함수를 넘겨야 해서 클라이언트 컴포넌트다.
const CORE_STACK_WIDTHS = ["w-[131px]", "w-[162px]", "w-[193px]", "w-[131px]", "w-[115px]"];
const noop = () => {};

export default function HomeLoading() {
  return (
    <>
      <p role="status" className="sr-only">
        불러오는 중
      </p>
      <div inert>
        <Container as="section" className="pt-fluid-40-104 pb-fluid-96-140">
          <div className="flex flex-col gap-fluid-40-64">
            <div className="flex flex-col items-center gap-fluid-40-88 lg:flex-row">
              <div className="relative aspect-[440/301] w-fluid-240-440 shrink-0">
                <PaperAsset name="blob-blue-sleepy" className="inset-0 rotate-9" priority />
              </div>
              <div className="flex w-full flex-col items-center gap-5 lg:items-start">
                <Skeleton className="my-[3.5px] h-2.5 w-[157px]" />
                <div className="flex h-(--text-display-fluid-m-l--line-height) w-full items-center">
                  <Skeleton className="h-[55%] w-full" />
                </div>
                <div className="flex w-full flex-col items-center lg:items-start">
                  <Skeleton className="my-1.5 h-[15px] w-full" />
                  {/* 좁은 화면에서는 소개가 한 줄 더 내려간다 */}
                  <Skeleton className="my-1.5 h-[15px] w-full sm:hidden" />
                  <Skeleton className="my-1.5 h-[15px] w-[55%]" />
                </div>
                <div className="flex w-full flex-wrap justify-center gap-3 pt-2 lg:justify-start">
                  <Button icon="code" className="min-w-40 flex-1 sm:flex-none">
                    GitHub
                  </Button>
                  <Button variant="outline" icon="mail" className="min-w-40 flex-1 sm:flex-none">
                    이메일
                  </Button>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-center gap-3 lg:flex-row lg:flex-wrap">
              <p className="font-mono text-mono-l text-content-03 lg:pr-2">CORE STACK</p>
              <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
                {CORE_STACK_WIDTHS.map((width, i) => (
                  <Skeleton key={i} shape="pill" className={`h-[52px] ${width}`} />
                ))}
              </div>
            </div>
          </div>
        </Container>

        <Container as="section" className="pt-10 pb-fluid-96-120">
          <div className="flex flex-col">
            <div className="flex flex-col gap-fluid-12-16 md:flex-row md:items-end md:justify-between">
              <SectionTitle className="self-start">주요 프로젝트</SectionTitle>
              <div className="flex items-center justify-between gap-3">
                <TextLink href="/projects">전체 프로젝트 보기 →</TextLink>
                <div className="flex gap-3">
                  <CarouselArrow direction="prev" disabled />
                  <CarouselArrow direction="next" />
                </div>
              </div>
            </div>
            {/* 카드 폭은 캐러셀과 같다: 1280 이상 3열 · 768 이상 2열 · 그 아래 1열(최대 432) */}
            <div className="flex gap-(--carousel-gap) pt-[70px] pb-7 [--carousel-gap:var(--spacing-fluid-24-40)]">
              <Skeleton
                shape="block"
                className="mx-auto h-[522px] w-full max-w-[432px] md:max-w-none md:basis-[calc((100%-var(--carousel-gap))/2)] xl:basis-[calc((100%-2*var(--carousel-gap))/3)]"
              />
              <Skeleton
                shape="block"
                className="hidden h-[522px] basis-[calc((100%-var(--carousel-gap))/2)] md:block xl:basis-[calc((100%-2*var(--carousel-gap))/3)]"
              />
              <Skeleton
                shape="block"
                className="hidden h-[522px] basis-[calc((100%-2*var(--carousel-gap))/3)] xl:block"
              />
            </div>
            <CarouselDots count={3} active={0} onSelect={noop} className="mt-8" />
          </div>
        </Container>

        <Container as="section" className="pt-10 pb-fluid-128-200">
          <div className="flex flex-col">
            <div className="flex flex-col items-start gap-3 md:flex-row md:items-end md:justify-between">
              <SectionTitle tape="sage">블로그</SectionTitle>
              <TextLink href="/blog">블로그 전체 보기 →</TextLink>
            </div>
            {/* 1024 이상은 큰 카드(520) + 오른쪽 목록(간격 56). 그 아래는 큰 카드의 썸네일(16:10)과 글 줄을 따로 그린다. */}
            <div className="mt-24 flex flex-col gap-fluid-40-56 lg:flex-row">
              <div className="flex flex-col gap-5 lg:w-[520px] lg:shrink-0">
                <Skeleton shape="block" className="aspect-[16/10] w-full lg:aspect-auto lg:h-[486px]" />
                <div className="flex flex-col gap-2.5 px-1 lg:hidden">
                  <Skeleton className="my-[10px] h-[19px] w-[80%]" />
                  <Skeleton className="my-1.5 h-[15px] w-full" />
                  <Skeleton className="my-1 h-[13px] w-[40%]" />
                  <Skeleton shape="pill" className="h-6 w-[60%]" />
                </div>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-10 lg:justify-between">
                <Skeleton shape="block" className="h-[142px] w-full" />
                <Skeleton shape="block" className="h-[142px] w-full" />
                <Skeleton shape="block" className="hidden h-[142px] w-full xl:block" />
              </div>
            </div>
          </div>
        </Container>
      </div>
    </>
  );
}
