"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, type KeyboardEvent, useCallback, useEffect, useId, useRef, useState } from "react";
import { prepareImage } from "@/shared/libs/upload/upload-image";
import { unwrapApiResult } from "@/shared/libs/api";
import { type SkillView, matchSkillCategory } from "@/shared/_controllers/skill";
import { Button } from "@/shared/components/button";
import { ButtonCompact } from "@/shared/components/button-compact";
import { AlertDanger, FormLabel, FormMessage, TextField } from "@/shared/components/form";
import { Icon } from "@/shared/components/icon";
import { Modal } from "@/shared/components/modal";
import { SkillLogo } from "@/shared/components/skill";
import { useDismiss } from "@/shared/hooks";
import { cn } from "@/shared/utils";
import { createSkillAction, updateSkillAction } from "@/shared/_controllers/skill/skill.action";

// Figma 오버레이 · 기술 스택 추가 + Upload / Icon Tile. 수정도 같은 창을 쓴다.
// 카테고리는 직접 입력하고, 이미 쓰는 카테고리를 아래 목록에서 골라 넣을 수도 있다(목록에 없으면 새 카테고리).
// 아이콘은 없어도 된다(없으면 화면에 이름만 보인다).
// 아이콘은 고를 때 검사·변환만 하고 미리보기를 보여 준다. 파일은 저장할 때 이름·카테고리와 함께 보낸다.

/** Spring 기술 스택 카테고리 최대 길이 */
const CATEGORY_MAX_LENGTH = 100;

type SkillDialogProps = {
  open: boolean;
  skill?: SkillView;
  /** 이미 쓰는 카테고리(입력 칸 아래 제안 목록) */
  categories: string[];
  onClose: () => void;
};

export function SkillDialog(props: SkillDialogProps) {
  const { open, skill, categories, onClose } = props;
  return (
    <Modal open={open} onClose={onClose} labelledBy="skill-dialog-title">
      {open && <SkillForm key={skill?.skillId ?? "new"} skill={skill} categories={categories} onClose={onClose} />}
    </Modal>
  );
}

function SkillForm(props: Omit<SkillDialogProps, "open">) {
  const { skill, categories, onClose } = props;
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(skill?.name ?? "");
  const [category, setCategory] = useState(skill?.category ?? "");
  const [categoryError, setCategoryError] = useState<string | null>(null);
  // file이 있으면 새로 고른 아이콘(url은 미리보기 주소), 없으면 저장된 아이콘
  const [icon, setIcon] = useState<{ file: File | null; url: string } | null>(
    skill?.iconUrl ? { file: null, url: skill.iconUrl } : null,
  );
  const [iconPreparing, setIconPreparing] = useState(false);
  const [iconError, setIconError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  // 미리보기 주소(blob:)는 바뀌거나 창이 닫힐 때 돌려준다
  const previewUrl = icon?.file ? icon.url : null;
  useEffect(() => () => void (previewUrl && URL.revokeObjectURL(previewUrl)), [previewUrl]);

  const save = useMutation({
    mutationFn: async () => {
      // 수정은 바뀐 항목만 넣는다(Spring PATCH). 바뀐 게 없으면 요청하지 않는다.
      const form = new FormData();
      if (!skill || name.trim() !== skill.name) form.set("name", name.trim());
      // 대소문자만 다르게 입력했으면 이미 쓰는 카테고리로 맞춘다
      const nextCategory = matchSkillCategory(category, categories);
      if (!skill || nextCategory !== skill.category) form.set("category", nextCategory);
      if (icon?.file) form.set("icon", icon.file);
      if (skill?.iconUrl && !icon) form.set("deleteIcon", "true");
      if (skill && [...form.keys()].length === 0) return null;
      return unwrapApiResult(await (skill ? updateSkillAction(skill.skillId, form) : createSkillAction(form)));
    },
    onSuccess: async () => {
      // 기술 이름·아이콘은 게시글·프로젝트·프로필·대시보드에도 보인다.
      await queryClient.invalidateQueries();
      onClose();
    },
  });

  async function pickIcon(file: File) {
    setIconError(null);
    setIconPreparing(true);
    try {
      const prepared = await prepareImage(file, "skill");
      setIcon({ file: prepared, url: URL.createObjectURL(prepared) });
    } catch (failure) {
      setIconError(failure instanceof Error ? failure.message : "아이콘을 올리지 못했어요.");
    } finally {
      setIconPreparing(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const nextNameError = name.trim() ? null : "이름을 입력해 주세요.";
    const nextCategoryError = category.trim() ? null : "카테고리를 입력해 주세요.";
    setNameError(nextNameError);
    setCategoryError(nextCategoryError);
    if (nextNameError || nextCategoryError) return;
    save.mutate();
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex w-[420px] max-w-[calc(100vw-32px)] flex-col gap-[18px] rounded-pill border-[1.5px] border-line-01 bg-background-01 p-6"
    >
      <div className="flex items-center justify-between">
        <h2 id="skill-dialog-title" className="font-display text-title-3 text-content-01">
          {skill ? "기술 스택 수정" : "기술 스택 추가"}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="flex size-8 items-center justify-center rounded-lg text-primary-strong hover:bg-primary-subtle"
        >
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <FormLabel>아이콘</FormLabel>
        <div className="flex items-center gap-3">
          {icon ? (
            <div className="relative flex size-24 items-center justify-center rounded-xl border border-line-02 bg-background-01">
              <span className="flex size-12 items-center justify-center rounded-lg bg-background-05 text-primary-strong">
                <SkillLogo iconUrl={icon.url} size={28} />
              </span>
              <button
                type="button"
                onClick={() => setIcon(null)}
                aria-label="아이콘 지우기"
                className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-xl border border-line-02 bg-background-01 text-primary-strong"
              >
                <Icon name="close" size={12} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={iconPreparing}
              className="flex size-24 flex-col items-center justify-center gap-1.5 rounded-xl bg-background-04 disabled:opacity-60"
            >
              <span className="flex size-7 items-center justify-center rounded-xl bg-content-02 text-content-inverse">
                <Icon name="plus" size={14} />
              </span>
              <span className="text-[11px] leading-4 text-content-03">
                {iconPreparing ? "올리는 중…" : "아이콘 추가"}
              </span>
            </button>
          )}
          <p className="text-caption text-content-03">
            1:1 정사각형 권장
            <br />
            PNG, JPG, GIF, SVG, WebP
            <br />
            장당 10MB 이하 · 없으면 이름만 보여요
          </p>
        </div>
        {iconError && <FormMessage status="error">{iconError}</FormMessage>}
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/svg+xml,image/webp"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void pickIcon(file);
          }}
        />
      </div>

      <div className="flex flex-col gap-2">
        <FormLabel htmlFor="skill-name" required>
          이름
        </FormLabel>
        <TextField
          id="skill-name"
          value={name}
          invalid={Boolean(nameError)}
          placeholder="예: Spring Boot"
          onChange={(event) => {
            setName(event.target.value);
            setNameError(null);
            save.reset();
          }}
        />
        {nameError && <FormMessage status="error">{nameError}</FormMessage>}
      </div>

      <div className="flex flex-col gap-2">
        <FormLabel htmlFor="skill-category" required>
          카테고리
        </FormLabel>
        <CategoryField
          id="skill-category"
          value={category}
          categories={categories}
          invalid={Boolean(categoryError)}
          onChange={(next) => {
            setCategory(next);
            setCategoryError(null);
            save.reset();
          }}
        />
        {categoryError && <FormMessage status="error">{categoryError}</FormMessage>}
      </div>

      {save.error && <AlertDanger>{save.error.message}</AlertDanger>}
      <div className="flex justify-end gap-2">
        <ButtonCompact onClick={onClose} className="h-11 px-4">
          취소
        </ButtonCompact>
        <Button type="submit" size="M" disabled={save.isPending || iconPreparing}>
          {skill ? "저장하기" : "추가하기"}
        </Button>
      </div>
    </form>
  );
}

type CategoryFieldProps = {
  id: string;
  value: string;
  categories: string[];
  invalid: boolean;
  onChange: (value: string) => void;
};

// 카테고리 입력 칸 + 제안 목록. 칸을 누르거나 입력하면 이미 쓰는 카테고리 중 입력한 글자가 들어간 것을 보여 준다.
// ↑↓로 고르고 Enter로 넣는다. 목록에 없는 값은 그대로 새 카테고리가 된다.
function CategoryField(props: CategoryFieldProps) {
  const { id, value, categories, invalid, onChange } = props;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(rootRef, open, close);

  const keyword = value.trim().toLowerCase();
  const options = categories.filter((category) => category.toLowerCase().includes(keyword));
  const showList = open && options.length > 0;

  function pick(category: string) {
    onChange(category);
    setOpen(false);
    setActive(-1);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && showList && active >= 0) {
      event.preventDefault();
      pick(options[active]);
    } else if (event.key === "Escape" && showList) {
      // 목록만 닫고 창(dialog)은 닫지 않는다
      event.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <TextField
        id={id}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        maxLength={CATEGORY_MAX_LENGTH}
        value={value}
        invalid={invalid}
        placeholder="예: Backend"
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute top-[54px] right-0 left-0 z-20 flex max-h-[220px] flex-col gap-0.5 overflow-y-auto rounded-xl border border-line-01 bg-content-inverse p-1.5 shadow-panel"
        >
          {options.map((category, index) => (
            <li key={category} id={`${listId}-${index}`} role="option" aria-selected={index === active}>
              <button
                type="button"
                tabIndex={-1}
                onClick={() => pick(category)}
                onMouseEnter={() => setActive(index)}
                className={cn(
                  "flex w-full items-center rounded-lg px-2.5 py-[9px] text-left text-body-m text-content-01 transition-colors",
                  index === active && "bg-primary-subtle",
                )}
              >
                <span className="truncate">{category}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
