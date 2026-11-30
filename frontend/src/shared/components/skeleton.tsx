import { cn } from "@/shared/utils";

// Figma Components › Skeleton. line = 글자 줄(줄 높이의 약 60%) · block = 카드·이미지·버튼 영역 · pill = 기술 칩·태그.
// 크기는 쓰는 곳에서 정한다. 1.2초 주기로 깜빡이고(theme.css의 skeleton-pulse), 줄인 움직임이면 멈춘다. 화면 낭독기에는 숨긴다.
const SHAPE = { line: "rounded-pill", block: "rounded-card", pill: "rounded-pill" } as const;

export function Skeleton({ shape = "line", className }: { shape?: keyof typeof SHAPE; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("shrink-0 animate-skeleton-pulse bg-line-01 motion-reduce:animate-none", SHAPE[shape], className)}
    />
  );
}
