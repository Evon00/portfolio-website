package com.jh.backend.swagger.post;

import com.jh.backend.common.annotation.ApiExceptionDocs;
import com.jh.backend.exception.ExceptionCode;
import io.swagger.v3.oas.annotations.Operation;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@Documented
@Operation(
        summary = "게시글 조회수 증가",
        description = """
                방문자가 게시글 상세를 볼 때 조회수를 올립니다. (인증 불필요)

                - 공개 상세 화면은 캐시된 본문을 먼저 보여 주고, 이 API로 조회수를 따로 올립니다.
                - 같은 IP가 24시간 안에 처음 요청하면 조회수가 1 증가하고, 조회 로그(IP, User-Agent)를 기록합니다.
                - 24시간 안에 다시 요청하면 조회수, 조회 로그 모두 변경되지 않고 현재 조회수만 응답합니다.
                - 방문자 IP는 Next 서버가 `X-Forwarded-For`로 전달합니다. (같은 서버에서 온 요청만 해석)
                - 조회수가 증가해도 본문 수정일(`postModifiedAt`)은 바뀌지 않습니다.
                - 삭제됐거나 존재하지 않는 게시글은 404입니다.

                ---

                ## Request
                | 필드명 | 타입 | 필수여부 | 설명 |
                |:-------|:-----|:----:|:-----|
                | `postId` | `Long` | ✅ | 게시글 PK (Path) |

                ---

                ## Response
                | 필드명 | 타입 | 설명 |
                |:-------|:-----|:-----|
                | `postView` | `Long` | 조회수 (이번 요청 반영) |
                """
)
@ApiExceptionDocs({
        ExceptionCode.POST_NOT_FOUND
})
public @interface IncreasePostViewSwaggerDocs {
}
