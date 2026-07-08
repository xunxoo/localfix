// 사각지대 분석 페이지(지도 폴리곤 / 범례 그라데이션 바 / 탭 활성 버튼)가
// 전부 여기 정의된 스케일만 참조하도록 모아둔 단일 소스.
// 이 페이지 전용 색상이며 다른 페이지/공통 컴포넌트에는 쓰이지 않는다.

// unified.css의 --primary(브랜드 보라)를 밀집도 스케일의 제일 진한 값으로 재사용.
// getComputedStyle을 쓸 수 없는 환경(SSR/테스트) 대비 폴백 — unified.css의 --primary가
// 바뀌면 이 폴백값도 같이 맞춰줘야 함.
const PRIMARY_FALLBACK_HEX = "#6338F5";

function resolvePrimaryHex() {

    if (typeof document === "undefined") {
        return PRIMARY_FALLBACK_HEX;
    }

    const value = getComputedStyle(document.documentElement)
        .getPropertyValue("--primary")
        .trim();

    return value || PRIMARY_FALLBACK_HEX;

}

// 신고 밀집도: 인디고/바이올렛 순차 스케일 (값 클수록 진하게)
export const DENSITY_SCALE = [
    "#ede9fe",
    "#c4b5fd",
    "#8b5cf6",
    "#6d28d9",
    resolvePrimaryHex()
];

// 신고 사각지대: 로즈 순차 스케일 (사각지대 정도가 클수록 진하게)
export const BLINDSPOT_SCALE = [
    "#ffe4e6",
    "#fda4af",
    "#fb7185",
    "#e11d48",
    "#9f1239"
];

// 범례 바에서 폴리곤과 정확히 같은 색을 쓰기 위한 hex 노출.
export const DENSITY_LIGHT_HEX = DENSITY_SCALE[0];
export const DENSITY_DARK_HEX = DENSITY_SCALE[DENSITY_SCALE.length - 1];
export const BLINDSPOT_LIGHT_HEX = BLINDSPOT_SCALE[0];
export const BLINDSPOT_DARK_HEX = BLINDSPOT_SCALE[BLINDSPOT_SCALE.length - 1];

// 탭 활성 버튼 색 — 스케일 최상단(가장 진한 값)이 아니라 한 단계 앞
// (index 3)을 써서 버튼이 지도 최고 밀집/최고 사각지대 색보다 살짝 밝다.
export const DENSITY_TAB_ACTIVE_HEX = DENSITY_SCALE[3];
export const BLINDSPOT_TAB_ACTIVE_HEX = BLINDSPOT_SCALE[3];

function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function lerp(a, b, t) {
    return Math.round(a + (b - a) * t);
}

function toHex({ r, g, b }) {
    return `#${[r, g, b].map(v => v.toString(16).padStart(2, "0")).join("")}`;
}

// scale(hex 5개)의 인접한 두 단계 사이를 선형 보간해 0~1 사이 어떤 t도
// 부드러운 색으로 바꾼다. 범례 바가 이 5개 색을 균등 간격으로 이어 그린
// linear-gradient와 동일한 결과가 나오도록, 구간도 (scale.length - 1)로 균등 분할.
function interpolateScale(scale, t) {

    const clamped = Math.min(Math.max(t, 0), 1);

    const segments = scale.length - 1;
    const scaled = clamped * segments;
    const index = Math.min(Math.floor(scaled), segments - 1);
    const localT = scaled - index;

    const from = hexToRgb(scale[index]);
    const to = hexToRgb(scale[index + 1]);

    return toHex({
        r: lerp(from.r, to.r, localT),
        g: lerp(from.g, to.g, localT),
        b: lerp(from.b, to.b, localT)
    });

}

// reportCount가 클수록 진한 색. min===max(전부 동률 — 전부 0건인 경우 포함)면
// 변별력이 없으므로 스케일 최상단(제일 밝은 색)을 기본값으로 쓴다.
export function getDensityColor(reportCount, minCount, maxCount) {

    if (maxCount === minCount) {
        return DENSITY_SCALE[0];
    }

    const t = (reportCount - minCount) / (maxCount - minCount);

    return interpolateScale(DENSITY_SCALE, t);

}

// reportRate(인구 만 명당 신고 건수)가 낮을수록(=사각지대에 가까울수록) 진한 색.
// min===max면 위와 같은 이유로 스케일 최상단을 기본값으로 쓴다.
export function getBlindspotColor(reportRate, minRate, maxRate) {

    if (maxRate === minRate) {
        return BLINDSPOT_SCALE[0];
    }

    const t = 1 - (reportRate - minRate) / (maxRate - minRate);

    return interpolateScale(BLINDSPOT_SCALE, t);

}
