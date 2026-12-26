const BLINDSPOT_RATIO = 0.3;

// GeoJSON 원본 지역명 -> 데이터 단위 지역명 매핑.
// 분할된 시(청주시상당구/서원구/흥덕구/청원구, 수원시장안구/권선구/... 등)는
// "<시이름>시" + "<구이름>구" 형태로 공백 없이 이어져 있으므로, 첫 번째 "시" 뒤를
// 시 이름으로, 나머지를 구 이름으로 보고 시 단위로 모아 인구 데이터와 맞춘다.
// (전국 250개 지역명 중 이 패턴에 해당하는 건 실제로 분할된 11개 시뿐임 — 나머지는
// "시"가 없거나 "구"로 끝나지 않아 그대로 통과된다.)
export function regionKeyOf(rawName) {
    const match = rawName.match(/^(.+?시)(.+구)$/);
    return match ? match[1] : rawName;
}

// population: [{ name, population }] — 선택된 도의 인구 데이터 (assets/population/<slug>-population.json)
// reportCounts: { "지역명": 건수, ... } — 신고 집계 API 응답 또는 mock 폴백
export function buildRegionTable(population, reportCounts) {

    const table = {};

    population.forEach(({ name, population: pop }) => {
        table[name] = {
            name,
            population: pop,
            reportCount: reportCounts[name] ?? 0,
            reportRate: 0,
            isBlindspot: false
        };
    });

    Object.values(table).forEach(region => {
        // 신고율 = 신고건수 / 인구 * 10000 (만 명당 건수)
        region.reportRate = (region.reportCount / region.population) * 10000;
    });

    // 신고율이 동률(특히 신고 0건이 여러 곳일 때 전부 0)이면 population.json에
    // 나열된 순서가 그대로 순위로 새어나가 버린다 — 그 순서엔 아무 의미가 없으므로
    // 인구가 많을수록(같은 신고율이면 그만큼 신고 안 된 실제 인원이 많다는 뜻) 더
    // 사각지대에 가깝다고 보고 동률을 명시적으로 인구 내림차순으로 깨트린다.
    const sortedByRateAsc = Object.values(table)
        .slice()
        .sort((a, b) => {

            if (a.reportRate !== b.reportRate) {
                return a.reportRate - b.reportRate;
            }

            return b.population - a.population;

        });

    const blindspotCount = Math.round(sortedByRateAsc.length * BLINDSPOT_RATIO);

    sortedByRateAsc.slice(0, blindspotCount).forEach(region => {
        table[region.name].isBlindspot = true;
    });

    return table;

}

// 폴리곤(geojson)과 데이터 테이블(population 기반)이 서로 빠짐없이 대응되는지 확인.
export function validateRegionMapping(rawNames, regionTable) {

    const mappedKeys = new Set();

    rawNames.forEach(rawName => {

        const key = regionKeyOf(rawName);

        if (!regionTable[key]) {
            console.warn(`[BlindspotMap] "${rawName}" -> "${key}"로 매핑됐지만 데이터 테이블에 "${key}" 항목이 없음`);
            return;
        }

        mappedKeys.add(key);

    });

    Object.keys(regionTable).forEach(regionName => {
        if (!mappedKeys.has(regionName)) {
            console.warn(`[BlindspotMap] 데이터 테이블엔 "${regionName}"이 있는데 대응되는 폴리곤이 지도에 하나도 없음`);
        }
    });

}
