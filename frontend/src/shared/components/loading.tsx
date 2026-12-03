import { cn } from "@/shared/utils";
import { PaperAsset } from "@/shared/components/paper/paper-asset";

// Figma Components › Loading. 라벤더 캐릭터를 20%로 깔고, 같은 캐릭터(100%)를 아래에서 위로 드러낸다(theme.css의 loading-fill).
// 줄인 움직임(prefers-reduced-motion)이면 멈춘 100% 상태로 둔다. 화면 낭독기에는 "불러오는 중"만 읽힌다.
export function Loading({ className }: { className?: string }) {
  return (
    <div role="status" className={cn("flex flex-col items-center gap-3", className)}>
      <span className="relative h-[120px] w-[180px]">
        <PaperAsset name="blob-lavender-surprised" className="inset-0 opacity-20" priority />
        <PaperAsset
          name="blob-lavender-surprised"
          className="inset-0 animate-loading-fill motion-reduce:animate-none"
          priority
        />
      </span>
      <p aria-hidden className="font-display text-title-3 text-content-02">
        Loading...
      </p>
      <span className="sr-only">불러오는 중</span>
    </div>
  );
}
