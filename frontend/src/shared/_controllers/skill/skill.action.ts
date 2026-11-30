"use server";

import { toMultipartBody } from "@/shared/libs/api/client";
import { withAdminAction } from "@/shared/libs/auth/guard";
import { createSkill, deleteSkill, updateSkill } from "./skill.service";
import { type SkillCategory, toSkillCategoryValue, toSkillView } from "./skill.types";

// 아이콘 파일이 있어 화면은 FormData(name · category · icon · deleteIcon)로 보내고, 여기서 Spring multipart로 바꾼다.
// 수정은 Spring PATCH 방식이다: 화면이 바뀐 항목만 넣고, 넣지 않은 항목은 보내지 않는다(기존 값 유지).

function readForm(form: FormData) {
  const name = form.get("name");
  const category = form.get("category");
  const icon = form.get("icon");
  return {
    name: typeof name === "string" ? name.trim() : undefined,
    category: typeof category === "string" ? toSkillCategoryValue(category as SkillCategory) : undefined,
    icon: icon instanceof Blob && icon.size > 0 ? icon : null,
    deleteIcon: form.get("deleteIcon") === "true",
  };
}

export async function createSkillAction(form: FormData) {
  return withAdminAction(async () => {
    const { name, category, icon } = readForm(form);
    const skill = await createSkill(toMultipartBody({ skillName: name, skillCategory: category }, { file: icon }));
    return toSkillView(skill);
  });
}

export async function updateSkillAction(skillId: number, form: FormData) {
  return withAdminAction(async () => {
    const { name, category, icon, deleteIcon } = readForm(form);
    const skill = await updateSkill(
      { skillId },
      toMultipartBody(
        { skillName: name, skillCategory: category, deleteIcon: !icon && deleteIcon ? true : undefined },
        { file: icon },
      ),
    );
    return toSkillView(skill);
  });
}

export async function deleteSkillAction(skillId: number) {
  return withAdminAction(async () => {
    await deleteSkill({ skillId });
    return null;
  });
}
