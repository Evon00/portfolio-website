import "server-only";

import { headers } from "next/headers";

// 방문자 IP를 Spring에 넘긴다. 브라우저는 Spring을 직접 부르지 않으므로(Next가 127.0.0.1에서 부른다)
// 넘기지 않으면 Spring은 모든 방문자를 127.0.0.1 하나로 본다(요청 제한 · 조회수 · 로그가 방문자별로 나뉘지 않는다).
// Spring은 같은 서버에서 온 요청의 X-Forwarded-For만 믿고 방문자 IP로 쓴다(forward-headers-strategy=native).

/**
 * 방문자 IP. 운영에서는 nginx가 넣는 X-Real-IP를 쓰고, 없으면 X-Forwarded-For의 마지막 값(바로 앞 프록시가 붙인 값)을 쓴다.
 * 앞쪽 값은 방문자가 마음대로 넣을 수 있어 쓰지 않는다.
 */
export function visitorIp(requestHeaders: Headers) {
  const realIp = requestHeaders.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = requestHeaders
    .get("x-forwarded-for")
    ?.split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  return forwarded?.at(-1) ?? null;
}

/** Spring 요청에 붙일 방문자 IP 헤더 (IP를 모르면 빈 객체) */
export function forwardedFor(requestHeaders: Headers): Record<string, string> {
  const ip = visitorIp(requestHeaders);
  return ip ? { "X-Forwarded-For": ip } : {};
}

/** 지금 처리 중인 요청(화면 · 서버 액션 · 라우트 핸들러)의 방문자 IP 헤더. 요청 밖이면 빈 객체 */
export async function currentForwardedFor(): Promise<Record<string, string>> {
  try {
    return forwardedFor(await headers());
  } catch {
    return {};
  }
}
