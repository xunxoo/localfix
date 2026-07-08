import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// 라우트(경로)가 바뀔 때마다 스크롤을 최상단으로 이동.
// React Router는 클라이언트 사이드 네비게이션 시 스크롤 위치를 자동으로
// 초기화하지 않으므로, 다른 페이지로 이동했을 때 이전 페이지의 스크롤
// 위치가 그대로 남아있는 것을 방지하기 위해 필요함.
// 경로에 해시(#섹션)가 있으면 최상단 대신 해당 섹션으로 스크롤.
function ScrollToTop() {

    const { pathname, hash } = useLocation();

    useEffect(() => {

        if (hash) {

            const target = document.getElementById(hash.slice(1));

            if (target) {
                target.scrollIntoView({ behavior: "auto", block: "start" });
                return;
            }

        }

        window.scrollTo(0, 0);

    }, [pathname, hash]);

    return null;
}

export default ScrollToTop;
