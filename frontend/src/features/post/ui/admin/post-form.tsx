"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { clearDraft, useSaveDraftOnExpire, useStoredDraft } from "@/features/auth/hooks/use-session-draft";
import { SkillPicker } from "@/features/skill/ui/skill-picker";
import { adminQueryKeys, isApiError, unwrapApiResult } from "@/shared/libs/api";
import type { UpdatePostRequestDto } from "@/shared/_generated";
import type { PostEditView, PostMediaView } from "@/shared/_controllers/post";
import { prepareImage } from "@/shared/libs/upload/upload-image";
import { EditorPlaceholder } from "@/shared/components/admin/editor-placeholder";
import { EditorHeader } from "@/shared/components/admin/editor-header";
import { AdminPanel } from "@/shared/components/admin/panel";
import { AdminLoading } from "@/shared/components/admin/state";
import { confirmSlug, SlugField, type SlugStatus, withTitle } from "@/shared/components/admin/slug-field";
import { FormField, FormMessage, Textarea, TextField } from "@/shared/components/form";
import { useFieldErrors } from "@/shared/hooks";
import { checkContentFields } from "@/shared/utils";
import { createPostAction, updatePostAction, uploadPostImageAction } from "@/shared/_controllers/post/post.action";
import { useSkillListQuery } from "@/shared/_controllers/skill";

// Figma 관리자 · 게시글 작성 / 수정. 상태는 컴포넌트 state, 검증은 등록할 때 직접 한다(설계 문서 2절).
// 본문 이미지는 올릴 때마다 Spring이 id를 준다. 저장할 때 본문에 남아 있는 이미지의 id만 보내 게시글에 연결한다
// (지운 이미지는 연결되지 않고, 연결되지 않은 이미지는 Spring 스케줄러가 정리한다).
// 수정은 Spring PATCH 방식이다: 불러온 값과 비교해 바뀐 필드만 보내고, 바뀐 게 없으면 요청하지 않는다.
const MarkdownEditor = dynamic(() => import("@/shared/components/markdown-editor/markdown-editor"), {
  ssr: false,
  loading: () => <EditorPlaceholder />,
});

type Field = "title" | "slug" | "summary" | "skills" | "content";
// 입력 칸 → 그 칸의 오류 문구
const FIELD_ERROR: Partial<Record<keyof PostDraft, Field>> = {
  summary: "summary",
  skillIds: "skills",
  content: "content",
};

type PostFormProps = { post?: PostEditView };

/** 401로 로그인이 끊겼을 때 보관하는 작성 중 내용 */
type PostDraft = {
  title: string;
  slug: string;
  slugTouched: boolean;
  summary: string;
  skillIds: number[];
  content: string;
  /** 이 글에 넣었던 이미지(기존 + 새로 올린 것). 저장할 때 본문에 남은 것만 보낸다. */
  medias: PostMediaView[];
};

/** 본문에 남아 있는 이미지의 id (본문에 처음 나오는 순서) */
function mediaIdsInContent(content: string, medias: PostMediaView[]) {
  return medias
    .filter((media) => content.includes(media.url))
    .sort((a, b) => content.indexOf(a.url) - content.indexOf(b.url))
    .map((media) => media.id);
}

const sameIds = (a: number[], b: number[]) => a.join() === b.join();

/** 저장된 글과 비교해 바뀐 필드만 모은다(Spring PATCH). */
function toPostChanges(
  post: PostEditView,
  next: Omit<PostDraft, "slug" | "slugTouched" | "medias"> & { postMediaIds: number[] },
) {
  const changes: UpdatePostRequestDto = {};
  if (next.title !== post.title) changes.postTitle = next.title;
  if (next.summary !== post.summary) changes.postSummary = next.summary;
  if (next.content !== post.content) changes.postContent = next.content;
  if (!sameIds(next.skillIds, post.skillIds)) changes.skillIds = next.skillIds;
  const savedMediaIds = mediaIdsInContent(post.content, post.medias);
  if (!sameIds(next.postMediaIds, savedMediaIds)) changes.postMediaIds = next.postMediaIds;
  return changes;
}

// 보관된 초안이 있으면 그것을 폼의 초기값으로 쓴다(다시 로그인한 뒤 복원).
export function PostForm({ post }: PostFormProps) {
  const draftKey = post ? `post:${post.postId}` : "post:new";
  const { ready, draft } = useStoredDraft<PostDraft>(draftKey);
  // 기술 목록까지 받은 뒤 폼을 한 번에 보여 준다(기술 선택칸은 같은 쿼리를 캐시에서 바로 읽는다).
  const skills = useSkillListQuery();
  if (!ready || skills.isPending) return <AdminLoading />;
  return <PostFormBody post={post} draftKey={draftKey} draft={draft} />;
}

function PostFormBody(props: PostFormProps & { draftKey: string; draft: PostDraft | null }) {
  const { post, draftKey, draft } = props;
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = Boolean(post);
  // 폼 값은 초안 보관 단위(PostDraft)와 같은 묶음 하나로 둔다. 초기값은 보관된 초안 → 저장된 글 순이고,
  // 슬러그만 저장된 값이 초안보다 먼저다(수정할 때는 슬러그를 바꿀 수 없다).
  const [form, setForm] = useState<PostDraft>(() => ({
    title: draft?.title ?? post?.title ?? "",
    slug: post?.slug ?? draft?.slug ?? "",
    slugTouched: draft?.slugTouched ?? isEdit,
    summary: draft?.summary ?? post?.summary ?? "",
    skillIds: draft?.skillIds ?? post?.skillIds ?? [],
    content: draft?.content ?? post?.content ?? "",
    medias: draft?.medias ?? post?.medias ?? [],
  }));
  const { title, slug, slugTouched, summary, skillIds, content } = form;
  const [slugStatus, setSlugStatus] = useState<SlugStatus>(isEdit ? "available" : "idle");
  const { errors, setErrors, clearErrors } = useFieldErrors<Field>();
  const setField = <K extends keyof PostDraft>(key: K, value: PostDraft[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    const errorKey = FIELD_ERROR[key];
    if (errorKey) clearErrors([errorKey]);
  };
  useSaveDraftOnExpire<PostDraft>(draftKey, form);

  // 에디터가 이미지를 올릴 때 부른다. 브라우저에서 WebP로 바꾼 뒤 올리고, 받은 id를 기억한다.
  async function uploadImage(file: File) {
    const image = new FormData();
    image.append("image", await prepareImage(file, "post"));
    const media = unwrapApiResult(await uploadPostImageAction(image));
    setForm((current) => ({ ...current, medias: [...current.medias, media] }));
    return { url: media.url };
  }

  const save = useMutation({
    mutationFn: async (fields: Omit<PostDraft, "slugTouched" | "medias"> & { postMediaIds: number[] }) => {
      if (!post) {
        unwrapApiResult(
          await createPostAction({
            postTitle: fields.title,
            postSlug: fields.slug,
            postSummary: fields.summary,
            postContent: fields.content,
            skillIds: fields.skillIds,
            postMediaIds: fields.postMediaIds,
          }),
        );
        return;
      }
      const changes = toPostChanges(post, fields);
      if (Object.keys(changes).length > 0) unwrapApiResult(await updatePostAction(post.postId, changes));
    },
    onSuccess: async () => {
      clearDraft(draftKey);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminQueryKeys.posts.all }),
        queryClient.invalidateQueries({ queryKey: adminQueryKeys.dashboard.all }),
      ]);
      router.push("/admin/posts");
    },
    onError: (error) => {
      if (isApiError(error) && error.status === 409) setSlugStatus("taken");
    },
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next = checkContentFields(form);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    if (!isEdit && slugStatus !== "available" && !(await confirmSlug("post", slug, setSlugStatus))) return;
    save.mutate({
      title: title.trim(),
      slug,
      summary: summary.trim(),
      content,
      skillIds,
      postMediaIds: mediaIdsInContent(content, form.medias),
    });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <EditorHeader
        noun="게시글"
        isEdit={isEdit}
        listHref="/admin/posts"
        saving={save.isPending || slugStatus === "checking"}
        restored={Boolean(draft) && !save.isSuccess}
        error={save.error}
      />

      <AdminPanel className="flex flex-col gap-[22px]">
        <FormField id="post-title" label="제목" required error={errors.title}>
          <TextField
            id="post-title"
            value={title}
            invalid={Boolean(errors.title)}
            placeholder="게시글 제목"
            onChange={(event) => {
              const next = event.target.value;
              setForm((current) => withTitle(current, next));
              clearErrors(slugTouched ? ["title"] : ["title", "slug"]);
              if (!slugTouched) setSlugStatus("idle");
            }}
          />
        </FormField>
        <SlugField
          type="post"
          value={slug}
          onChange={(value) => {
            setForm((current) => ({ ...current, slug: value, slugTouched: true }));
            clearErrors(["slug"]);
          }}
          status={slugStatus}
          onStatusChange={setSlugStatus}
          locked={isEdit}
          error={errors.slug}
        />
        <FormField id="post-summary" label="요약" required error={errors.summary}>
          <Textarea
            id="post-summary"
            value={summary}
            invalid={Boolean(errors.summary)}
            placeholder="목록과 메인에 보이는 요약 문장"
            onChange={(event) => setField("summary", event.target.value)}
            className="min-h-[98px]"
          />
        </FormField>
      </AdminPanel>

      <SkillPicker value={skillIds} onChange={(ids) => setField("skillIds", ids)} error={errors.skills} />

      <div className="flex flex-col gap-2.5">
        <MarkdownEditor
          value={content}
          onChange={(markdown) => setField("content", markdown)}
          kind="post"
          uploadImage={uploadImage}
          invalid={Boolean(errors.content)}
        />
        {errors.content && <FormMessage status="error">{errors.content}</FormMessage>}
        <FormMessage status="help">
          이미지는 툴바의 이미지 버튼으로 올리거나 본문에 끌어다 놓아 넣어요. 본문 첫 번째 이미지가 목록 썸네일로
          쓰여요.
        </FormMessage>
      </div>
    </form>
  );
}
