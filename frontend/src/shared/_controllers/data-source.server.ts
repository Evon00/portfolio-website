import "server-only";

// 도메인별 데이터 구현(Spring을 부르는 <도메인>/<도메인>.api.ts)을 모아 내보내는 곳.
// - 화면·캐시·액션은 <도메인>.service.ts(로그인은 auth.action.ts)만 부르고, 그 파일들이 이 줄을 따른다.
// - 새 도메인은 생성기가 출력하는 `export * as <도메인> from "./<도메인>/<도메인>.api";` 한 줄을 여기에 넣는다.
// auth는 Set-Cookie를 읽어야 해서 생성기가 아닌 직접 쓴 .api.ts다.
export * as auth from "./auth/auth.api";

export * as post from "./post/post.api";
// 조회수 증가는 방문자 헤더를 넘겨야 해서 직접 쓴 .api.ts다(post-view.api.ts).
export * as postView from "./post/post-view.api";

export * as project from "./project/project.api";

export * as skill from "./skill/skill.api";

export * as profile from "./profile/profile.api";

export * as stats from "./stats/stats.api";
