import Script from "next/script";
import { SiteShell } from "@/app/_components/site-shell";

// Google 애널리틱스. 공개 화면에만 넣고(어드민 제외), 실제 사이트 주소에서만 동작해 로컬 방문은 집계하지 않는다.
// 화면 이동(뒤로 가기 포함)의 조회수는 태그의 "브라우저 기록 이벤트" 설정이 센다.
const GOOGLE_TAG = `
if (location.hostname === "evon00.dev") {
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag("js", new Date());
  var script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-K3DQ7Q5F";
  document.head.appendChild(script);
}`;

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteShell>{children}</SiteShell>
      <Script id="google-tag">{GOOGLE_TAG}</Script>
    </>
  );
}
