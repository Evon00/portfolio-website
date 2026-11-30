import { InlineError } from "@/shared/components/inline-error";
import { Loading } from "@/shared/components/loading";

// Figma 관리자 · 불러오는 중. 화면에 처음 들어가 데이터가 아직 없을 때 사이드바까지 덮고 가운데에 Loading을 띄운다.
// 401 로그인 만료 창은 네이티브 <dialog>(최상위 층)라 이 위에 뜬다. 실패 표시는 Figma에 별도 시안이 없어 Inline Error로 맞춘다.
export function AdminLoading() {
  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-background-03 bg-[url(/images/paper-texture.webp)] bg-size-[100px_100px]">
      <Loading />
    </div>
  );
}

export function AdminLoadError({ onRetry }: { onRetry: () => void }) {
  return <InlineError title="데이터를 불러오지 못했어요" description="잠시 후 다시 시도해 주세요." onRetry={onRetry} />;
}
