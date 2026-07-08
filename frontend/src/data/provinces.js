// 사각지대 분석 페이지의 "도 선택" 드롭다운이 쓰는 전국 17개 시도 목록.
// slug는 assets/geo/<slug>-sigun.json, assets/population/<slug>-population.json
// 파일명과 그대로 대응하며, 백엔드 report-count API에 넘길 province 파라미터로도 쓰인다.
export const PROVINCES = [
    { slug: "seoul", name: "서울특별시" },
    { slug: "busan", name: "부산광역시" },
    { slug: "daegu", name: "대구광역시" },
    { slug: "incheon", name: "인천광역시" },
    { slug: "gwangju", name: "광주광역시" },
    { slug: "daejeon", name: "대전광역시" },
    { slug: "ulsan", name: "울산광역시" },
    { slug: "sejong", name: "세종특별자치시" },
    { slug: "gyeonggi", name: "경기도" },
    { slug: "gangwon", name: "강원특별자치도" },
    { slug: "chungbuk", name: "충청북도" },
    { slug: "chungnam", name: "충청남도" },
    { slug: "jeonbuk", name: "전북특별자치도" },
    { slug: "jeonnam", name: "전라남도" },
    { slug: "gyeongbuk", name: "경상북도" },
    { slug: "gyeongnam", name: "경상남도" },
    { slug: "jeju", name: "제주특별자치도" }
];

export function provinceNameOf(slug) {
    return PROVINCES.find(p => p.slug === slug)?.name ?? null;
}
