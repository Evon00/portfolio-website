import { Container } from "@/shared/components/container";
import { PaperAsset } from "@/shared/components/paper/paper-asset";
import { Skeleton } from "@/shared/components/skeleton";
import { TextLink } from "@/shared/components/text-link";

// Figma 블로그 상세 · 스켈레톤 · 1920. 배치는 page.tsx와 같고, 데이터 자리만 Skeleton이다.
// 목록에 없던 새 slug를 처음 열 때도 이 화면이 앱 셸로 먼저 나간다(page.tsx 주석).
export default function BlogPostLoading() {
  return (
    <>
      <p role="status" className="sr-only">
        불러오는 중
      </p>
      <div inert>
        <Container size="narrow" className="flex flex-col pt-fluid-24-40">
          <TextLink href="/blog" className="self-start">
            ← 블로그 목록
          </TextLink>
          <Skeleton className="mt-[47px] mb-[11px] h-[26px] w-full" />
          {/* 좁은 화면에서는 제목이 두 줄, 요약이 세 줄쯤으로 내려간다 */}
          <Skeleton className="my-[11px] h-[26px] w-[60%] md:hidden" />
          <div className="mt-4 flex gap-2">
            <Skeleton shape="pill" className="h-6 w-[73px]" />
            <Skeleton shape="pill" className="h-6 w-[117px]" />
            <Skeleton shape="pill" className="h-6 w-[88px]" />
          </div>
          <Skeleton className="mt-[17.5px] mb-[3.5px] h-[14px] w-full" />
          <Skeleton shape="block" className="mt-[22px] h-[127px] w-full md:h-[73px]" />
        </Container>

        <Container size="narrow" className="pt-[104px] pb-[60px]">
          <div className="relative">
            <PaperAsset name="blob-sage-smile" className="-top-[58px] left-10 h-[105.75px] w-[160px]" />
            <Skeleton shape="block" className="relative aspect-video w-full" />
          </div>
        </Container>

        <Container size="narrow" className="flex flex-col pb-40">
          <Skeleton className="my-[9px] h-[21px] w-full" />
          <div className="mt-[18px] flex flex-col">
            <Skeleton className="my-1.5 h-[15px] w-full" />
            <Skeleton className="my-1.5 h-[15px] w-[60%]" />
          </div>
          <div className="mt-3 flex flex-col">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="my-1.5 h-[15px] w-full" />
            ))}
          </div>
          <Skeleton className="mt-[35px] mb-1.5 h-[17px] w-full" />
          <Skeleton className="mt-[18px] mb-1.5 h-[15px] w-full" />
          <Skeleton shape="block" className="mt-5 h-[82px] w-full" />
        </Container>
      </div>
    </>
  );
}
