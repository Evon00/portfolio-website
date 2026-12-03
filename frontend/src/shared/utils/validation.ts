import { SLUG_PATTERN } from "./slug";

// 관리자 폼 검사. 한도는 Spring 검증과 같다(바꾸면 Spring DTO도 함께 본다).
export const LIMIT = {
  title: 100,
  summary: 200,
  url: 300,
  skills: 20,
  profileName: 10,
  profileIntro: 200,
  email: 300,
} as const;

/** http:// 또는 https://로 시작하는 주소 */
export const isWebUrl = (text: string) => /^https?:\/\/\S+$/.test(text);
/** https://로 시작하는 주소 */
export const isHttpsUrl = (text: string) => /^https:\/\/\S+$/.test(text);
export const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

type ContentField = "title" | "slug" | "summary" | "skills" | "content";

/** 게시글·프로젝트가 함께 쓰는 항목(제목 · 슬러그 · 요약 · 기술 스택 · 본문) 검사. 문제없는 칸은 빠진다. */
export function checkContentFields(values: {
  title: string;
  slug: string;
  summary: string;
  skillIds: number[];
  content: string;
}) {
  const { title, slug, summary, skillIds, content } = values;
  const errors: Partial<Record<ContentField, string>> = {};
  if (!title.trim()) errors.title = "제목을 입력해 주세요.";
  else if (title.trim().length > LIMIT.title) errors.title = `제목은 ${LIMIT.title}자까지 쓸 수 있어요.`;
  if (!slug) errors.slug = "슬러그를 입력해 주세요.";
  else if (!SLUG_PATTERN.test(slug)) errors.slug = "영문 소문자, 숫자, 하이픈(-)만 쓸 수 있어요.";
  if (!summary.trim()) errors.summary = "요약을 입력해 주세요.";
  else if (summary.trim().length > LIMIT.summary) errors.summary = `요약은 ${LIMIT.summary}자까지 쓸 수 있어요.`;
  if (skillIds.length === 0) errors.skills = "기술 스택을 하나 이상 골라 주세요.";
  else if (skillIds.length > LIMIT.skills) errors.skills = `기술 스택은 ${LIMIT.skills}개까지 고를 수 있어요.`;
  if (!content.trim()) errors.content = "본문을 입력해 주세요.";
  return errors;
}
