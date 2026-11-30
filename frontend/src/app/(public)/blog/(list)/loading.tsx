"use client";

import { Container } from "@/shared/components/container";
import { ListHeading } from "@/shared/components/list-heading";
import { Pagination } from "@/shared/components/pagination";
import { Skeleton } from "@/shared/components/skeleton";
import { SearchBar } from "@/features/post/ui/search-bar";
import { SearchScopeChips } from "@/features/post/ui/search-scope-chips";
import { SortToggle } from "@/features/post/ui/sort-toggle";

// Figma 블로그 목록 · 스켈레톤 · 1920. 배치는 blog-explorer.tsx · blog-cards.tsx(BlogRow)와 같고, 데이터 자리만 Skeleton이다.
// 검색바·정렬·페이지 번호는 모양만 보이고 누를 수 없다(inert). 함수를 넘겨야 해서 클라이언트 컴포넌트다.
// 글 행: 1024 이상은 한 덩어리(188), 그 아래는 썸네일(16:10)과 글 줄을 따로 그린다.
const noop = () => {};

const count = (
  <div className="flex h-[27px] items-center">
    <Skeleton className="h-[15px] w-[15px]" />
    <Skeleton className="h-[13px] w-[9px]" />
    <Skeleton className="h-[15px] w-[47px]" />
  </div>
);

export default function BlogLoading() {
  return (
    <>
      <p role="status" className="sr-only">
        불러오는 중
      </p>
      <div inert>
        <Container className="pt-fluid-40-56">
          <ListHeading
            title="블로그"
            tape="sage"
            count={<div className="hidden md:block">{count}</div>}
            character={{ name: "blob-sage-smile", className: "aspect-[170/112.36] w-fluid-120-170" }}
          />
        </Container>

        <Container className="pt-fluid-24-40">
          <div className="flex flex-col gap-fluid-12-24 rounded-pill border border-line-01 bg-background-01 px-fluid-16-17 py-fluid-16-19 md:flex-row md:items-center">
            <SearchBar
              scope="title"
              keyword=""
              onScopeChange={noop}
              onKeywordChange={noop}
              onSubmit={noop}
              hideScope
              className="flex-1 md:hidden"
            />
            <SearchBar
              scope="title"
              keyword=""
              onScopeChange={noop}
              onKeywordChange={noop}
              onSubmit={noop}
              className="hidden flex-1 md:flex"
            />
            <SearchScopeChips value="title" onChange={noop} className="md:hidden" />
            <SortToggle value="latest" onChange={noop} className="hidden md:inline-flex" />
          </div>
          <div className="mt-5 flex items-center justify-between md:hidden">
            {count}
            <SortToggle value="latest" onChange={noop} />
          </div>
        </Container>

        <Container className="pt-4 pb-fluid-96-120">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex flex-col gap-fluid-18-28 py-fluid-28-32 lg:py-5">
              <Skeleton shape="block" className="aspect-[16/10] w-full lg:aspect-auto lg:h-[188px]" />
              <div className="flex flex-col gap-2.5 lg:hidden">
                <Skeleton className="my-1.5 h-[18px] w-[80%]" />
                <Skeleton className="my-1 h-[13px] w-full" />
                <Skeleton className="my-1 h-[13px] w-[40%]" />
                <Skeleton shape="pill" className="h-6 w-[60%]" />
              </div>
            </div>
          ))}
          <Pagination page={1} totalPages={3} onChange={noop} className="mt-10" />
        </Container>
      </div>
    </>
  );
}
