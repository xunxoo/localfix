import { BLINDSPOT_MODE } from "./blindspotMode";

// regions(11개 시군 테이블)를 모드별 정렬 기준으로 줄 세우고 순위를 붙인다.
// - 밀집도 모드: 신고 건수 많은 순
// - 사각지대 모드: 신고율(만 명당) 낮은 순
export function getRankedRegions(regions, mode) {

    const list = Object.values(regions);

    // 신고율 동률(신고 0건이 여러 곳일 때 등)은 regionTable.js의 isBlindspot
    // 판정과 동일하게 인구 내림차순으로 깨트려서, 순위 목록과 사각지대 표시가
    // 서로 다른 지역을 가리키지 않게 맞춘다.
    const sorted = mode === BLINDSPOT_MODE.DENSITY
        ? list.slice().sort((a, b) => b.reportCount - a.reportCount)
        : list.slice().sort((a, b) => {

            if (a.reportRate !== b.reportRate) {
                return a.reportRate - b.reportRate;
            }

            return b.population - a.population;

        });

    return sorted.map((region, index) => ({
        ...region,
        rank: index + 1,
        totalCount: sorted.length
    }));

}
