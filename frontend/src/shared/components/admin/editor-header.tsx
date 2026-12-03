import { isApiError } from "@/shared/libs/api";
import { Button } from "@/shared/components/button";
import { ButtonCompact } from "@/shared/components/button-compact";
import { AlertDanger, FormMessage } from "@/shared/components/form";
import { AdminPageHeader } from "./page-header";

// 게시글·프로젝트 작성 / 수정 화면 위쪽: 제목 + 취소·저장 버튼, 초안 복원 안내, 저장 오류.
// 401(만료 오버레이)과 409(슬러그 칸에 "사용 중")는 다른 곳에서 보여 주므로 여기서는 알리지 않는다.
type EditorHeaderProps = {
  /** "게시글" · "프로젝트" */
  noun: string;
  isEdit: boolean;
  listHref: string;
  saving: boolean;
  /** 로그인이 끊기기 전 초안을 복원했으면 true */
  restored: boolean;
  error: Error | null;
};

export function EditorHeader(props: EditorHeaderProps) {
  const { noun, isEdit, listHref, saving, restored, error } = props;
  const hidden = isApiError(error) && [401, 409].includes(error.status ?? 0);
  return (
    <>
      <AdminPageHeader
        title={isEdit ? `${noun} 수정` : `새 ${noun}`}
        back={{ href: listHref, label: `${noun} 목록` }}
        actions={
          <>
            <ButtonCompact href={listHref} className="h-11 px-4">
              취소
            </ButtonCompact>
            <Button type="submit" size="M" disabled={saving}>
              {isEdit ? "저장하기" : "등록하기"}
            </Button>
          </>
        }
      />
      {restored && <FormMessage status="success">로그인이 끊기기 전에 쓰던 내용을 복원했어요.</FormMessage>}
      {error && !hidden && <AlertDanger>{error.message}</AlertDanger>}
    </>
  );
}
