"use client";

import { Container } from "@/shared/components/container";
import { ListHeading } from "@/shared/components/list-heading";
import { Pagination } from "@/shared/components/pagination";
import { Skeleton } from "@/shared/components/skeleton";

// Figma 프로젝트 목록 · 스켈레톤 · 1920. 배치는 page.tsx · project-list.tsx와 같고, 데이터 자리만 Skeleton이다.
// 페이지 번호는 모양만 보이고 누를 수 없다(inert). 함수를 넘겨야 해서 클라이언트 컴포넌트다.
const noop = () => {};

export default function ProjectsLoading() {
  return (
    <>
      <p role="status" className="sr-only">
        불러오는 중
      </p>
      <div inert>
        <Container className="pt-fluid-40-56">
          <ListHeading
            title="프로젝트"
            count={
              <div className="flex h-[27px] items-center">
                <Skeleton className="h-[15px] w-[15px]" />
                <Skeleton className="h-[13px] w-[9px]" />
                <Skeleton className="h-[15px] w-[90px]" />
              </div>
            }
            character={{ name: "blob-mustard-happy", className: "aspect-[170/101.4] w-fluid-120-170" }}
          />
        </Container>
        <Container className="pt-fluid-40-56 pb-fluid-96-120">
          <div className="flex flex-col gap-14">
            <div className="grid grid-cols-1 gap-x-8 gap-y-fluid-40-56 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} shape="block" className="h-[475px] md:h-[478px] xl:h-[486px]" />
              ))}
            </div>
            <Pagination page={1} totalPages={3} onChange={noop} className="mt-6" />
          </div>
        </Container>
      </div>
    </>
  );
}
