import "server-only";

import type { IncreasePostViewPath, IncreasePostViewResponseDto } from "@/shared/_generated";
import { publicApiClient } from "@/shared/libs/api/client";

// 조회수 증가는 방문자 User-Agent를 헤더로 넘겨야 해서(OpenAPI 문서에 없는 헤더) 생성기가 아닌 직접 쓴 .api.ts다.
// 방문자 IP(X-Forwarded-For)는 apiClient가 모든 요청에 붙이고(visitor.ts), 여기서는 서버 액션이 읽은 값을 그대로 다시 넣는다.
export type Visitor = { ip: string | null; userAgent: string | null };

export async function increasePostView(params: IncreasePostViewPath, visitor: Visitor) {
  return publicApiClient<IncreasePostViewResponseDto>(`/api/post/${params.postId}/view`, {
    method: "POST",
    headers: {
      ...(visitor.ip ? { "X-Forwarded-For": visitor.ip } : {}),
      ...(visitor.userAgent ? { "User-Agent": visitor.userAgent } : {}),
    },
  });
}
