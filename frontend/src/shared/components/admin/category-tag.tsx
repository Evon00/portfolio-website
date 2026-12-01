import { cn } from "@/shared/utils";

// Figma Components › Category Tag. 기본 5종은 Figma 색 그대로(이름은 대소문자 무시로 맞춘다).
const TONE: Record<string, string> = {
  frontend: "bg-primary-light text-primary-hover",
  backend: "bg-accent-sage-bg text-accent-sage-text",
  database: "bg-accent-blue-bg text-accent-blue-text",
  devops: "bg-accent-mustard-bg text-accent-mustard-text",
  tools: "bg-background-04 text-content-02",
};

// 그 밖의 카테고리(관리자가 새로 입력한 값)는 5종 색의 한 단계 진한 배경 중 하나를 이름으로 골라 늘 같은 색을 쓴다.
const EXTRA_TONES = [
  "bg-primary-muted text-primary-hover",
  "bg-accent-sage-muted text-accent-sage-text",
  "bg-accent-blue-muted text-accent-blue-text",
  "bg-accent-mustard-muted text-accent-mustard-text",
  "bg-background-05 text-content-01",
];

function toneOf(category: string) {
  const key = category.trim().toLowerCase();
  if (TONE[key]) return TONE[key];
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return EXTRA_TONES[hash % EXTRA_TONES.length];
}

export function CategoryTag({ category, className }: { category: string; className?: string }) {
  return (
    <span
      title={category}
      className={cn(
        "inline-flex max-w-full rounded-control px-2.5 py-0.5 font-mono text-mono-m",
        toneOf(category),
        className,
      )}
    >
      {/* 긴 카테고리는 한 줄로 자르고(…), 마우스를 올리면 전체가 보인다(title) */}
      <span className="truncate">{category}</span>
    </span>
  );
}
