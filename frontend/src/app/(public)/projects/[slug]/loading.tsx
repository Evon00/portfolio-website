import { Container } from "@/shared/components/container";
import { PaperAsset } from "@/shared/components/paper/paper-asset";
import { Skeleton } from "@/shared/components/skeleton";
import { TextLink } from "@/shared/components/text-link";

// Figma 프로젝트 상세 · 스켈레톤 · 1920. 배치는 page.tsx와 같고, 데이터 자리만 Skeleton이다.
// 목록에 없던 새 slug를 처음 열 때도 이 화면이 앱 셸로 먼저 나간다(page.tsx 주석).
const SKILL_WIDTHS = [
  "w-[110px]",
  "w-[172px]",
  "w-[172px]",
  "w-[79px]",
  "w-[110px]",
  "w-[94px]",
  "w-[79px]",
  "w-[79px]",
  "w-[102px]",
  "w-[87px]",
];

export default function ProjectDetailLoading() {
  return (
    <>
      <p role="status" className="sr-only">
        불러오는 중
      </p>
      <div inert>
        <Container size="medium" className="flex flex-col pt-fluid-24-40">
          <TextLink href="/projects" className="self-start">
            ← 프로젝트 목록
          </TextLink>
          <div className="mt-9 flex items-center gap-2.5">
            <Skeleton className="h-2.5 w-[133px]" />
            <Skeleton shape="pill" className="h-[27px] w-[71px]" />
          </div>
          <div className="mt-4 flex h-(--text-display-fluid-s-m--line-height) items-center">
            <Skeleton className="h-[55%] w-full" />
          </div>
          {/* 좁은 화면에서는 제목이 두 줄로 내려간다 */}
          <div className="flex h-(--text-display-fluid-s-m--line-height) items-center md:hidden">
            <Skeleton className="h-[55%] w-[60%]" />
          </div>
          <Skeleton className="mt-[18px] mb-1.5 h-[15px] w-full" />
          <div className="mt-7 flex flex-col gap-5">
            <div className="flex flex-wrap gap-2">
              {SKILL_WIDTHS.map((width, i) => (
                <Skeleton key={i} shape="pill" className={`h-9 ${width}`} />
              ))}
            </div>
            <div className="flex flex-wrap justify-end gap-3">
              <Skeleton shape="pill" className="h-[52px] w-[170px]" />
              <Skeleton shape="pill" className="h-[52px] w-[180px]" />
            </div>
          </div>
        </Container>

        <Container size="medium" className="pt-[110px] pb-[72px]">
          <div className="relative">
            <PaperAsset name="blob-lavender-surprised" className="-top-[75px] left-16 h-[89px] w-[134px]" />
            {/* 갤러리(16:9 이미지 + 썸네일 줄)를 한 덩어리로 */}
            <Skeleton shape="block" className="relative aspect-[960/672] w-full" />
          </div>
        </Container>

        <Container size="medium" className="flex flex-col pb-40">
          <Skeleton className="my-[9px] h-[21px] w-full" />
          <div className="mt-[18px] flex flex-col">
            <Skeleton className="my-1.5 h-[15px] w-full" />
            <Skeleton className="my-1.5 h-[15px] w-[60%]" />
          </div>
          <div className="mt-3 flex flex-col">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="my-1.5 h-[15px] w-full" />
            ))}
          </div>
          <Skeleton className="mt-[57px] mb-[9px] h-[21px] w-full" />
          <div className="mt-[18px] flex flex-col">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="my-1.5 h-[15px] w-full" />
            ))}
          </div>
        </Container>
      </div>
    </>
  );
}
