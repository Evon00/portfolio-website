"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/shared/components/icon";
import { increasePostViewAction } from "@/shared/_controllers/post/post.action";

// 상세 조회수 (설계 문서 6절): 캐시된 숫자를 먼저 보여 주고, 화면을 열 때마다 증가 요청을 보내 응답의 현재 조회수로 바꾼다.
// 같은 IP의 반복 증가(24시간 1회)는 Spring이 막고, 그때도 현재 조회수를 돌려준다. 그래서 새로고침해도 캐시된 옛 숫자로 돌아가지 않는다.
// 숫자 폭이 바뀌어도 흔들리지 않게 tabular-nums + 최소 폭.
export function ViewCount({ postId, initialCount }: { postId: number; initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  // 개발 모드(StrictMode)는 effect를 두 번 실행한다. 같은 IP의 동시 요청은 Spring이 두 번 셀 수 있어 화면당 한 번만 보낸다.
  const sentFor = useRef<number | null>(null);

  useEffect(() => {
    if (sentFor.current === postId) return;
    sentFor.current = postId;
    // 응답을 취소하지 않는다. 두 번째 effect는 요청하지 않으므로 첫 요청의 결과를 버리면 숫자가 바뀌지 않는다.
    void increasePostViewAction(postId).then((result) => {
      if (result.success) setCount(result.data.viewCount);
    });
  }, [postId]);

  const label = count.toLocaleString("ko-KR");
  return (
    <span className="flex items-center gap-1.5">
      <Icon name="eye" size={16} label="조회수" />
      <span className="inline-block text-left tabular-nums" style={{ minWidth: `${Math.max(label.length, 5)}ch` }}>
        {label}
      </span>
    </span>
  );
}
