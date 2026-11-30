import { cache } from "react";
import { findProfile } from "./profile.service";
import { toProfileView } from "./profile.types";

// 히어로 · 헤더 · 푸터가 쓰는 프로필. 캐시 없이 요청마다 Spring에서 받는다(Spring이 profile 캐시를 둔다).
// 레이아웃과 메인 화면이 같은 요청에서 함께 읽으므로 cache()로 Spring 호출을 한 번으로 묶는다. 요청 사이에는 저장하지 않는다.
export const getProfile = cache(async () => toProfileView(await findProfile()));
