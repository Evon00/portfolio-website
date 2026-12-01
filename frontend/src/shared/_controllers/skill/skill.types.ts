import type { FindAllSkillsItem } from "@/shared/_generated";

/**
 * 화면용 기술 스택. 목록 · 추가 · 수정 응답(모양이 같다)을 toSkillView로 바꿔 쓴다.
 * 카테고리는 Spring이 저장한 문자열 그대로다(정해진 목록이 없고, 관리자가 입력한 값으로 늘어난다).
 */
export type SkillView = {
  skillId: number;
  name: string;
  category: string;
  iconUrl: string | null;
  createdAt: string;
};

export function toSkillView(skill: FindAllSkillsItem): SkillView {
  return {
    skillId: skill.skillId,
    name: skill.skillName,
    category: skill.skillCategory,
    iconUrl: skill.skillUrl,
    createdAt: skill.createdAt,
  };
}

/**
 * 기술 스택들이 쓰는 카테고리 목록(중복 제거, 알파벳순 · 대소문자 무시).
 * Spring 카테고리 목록 API(GET /api/admin/skill/category)와 같은 기준이다: 삭제된 기술은 목록 조회에 없고, 대소문자만 다른 값은 각각 둔다.
 */
export function toSkillCategories(skills: SkillView[]) {
  return [...new Set(skills.map((skill) => skill.category))].sort(
    (a, b) => a.localeCompare(b, "en", { sensitivity: "base" }) || (a < b ? -1 : a > b ? 1 : 0),
  );
}

/** 입력한 카테고리가 이미 있는 값과 대소문자만 다르면 있는 값으로 맞춘다(같은 분류가 둘로 갈라지지 않게). */
export function matchSkillCategory(input: string, categories: string[]) {
  const value = input.trim();
  return categories.find((category) => category.toLowerCase() === value.toLowerCase()) ?? value;
}
