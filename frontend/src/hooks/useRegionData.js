import { useEffect, useMemo, useState } from "react";
import { getRegionReportCounts } from "../api/admin";
import { mockReportCounts } from "../data/mockReportCounts";
import { buildRegionTable } from "../data/regionTable";
import { provinceNameOf } from "../data/provinces";

// 선택된 도(provinceSlug)의 인구 데이터(assets/population/<slug>-population.json)를
// 불러오고, 신고 집계 API를 호출해 그 도의 시군구 데이터 테이블(regions)을 만든다.
// BlindspotMap(지도)과 사이드 패널 카드들이 같은 데이터를 공유하도록 여기 한 곳에서만 호출.
export function useRegionData(provinceSlug) {

    const [population, setPopulation] = useState(null);
    const [reportCounts, setReportCounts] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {

        if (!provinceSlug) {
            setIsLoading(false);
            return;
        }

        let cancelled = false;

        setIsLoading(true);
        setError(null);
        setPopulation(null);
        setReportCounts(null);

        import(`../assets/population/${provinceSlug}-population.json`)
            .then(mod => {
                if (!cancelled) {
                    setPopulation(mod.default);
                }
            });

        getRegionReportCounts(provinceNameOf(provinceSlug))
            .then(res => {

                if (!res.ok) {
                    throw new Error(`region-report-counts API status ${res.status}`);
                }

                return res.json();

            })
            .then(data => {

                if (cancelled) return;

                setReportCounts(data);
                setIsLoading(false);

            })
            .catch(err => {

                if (cancelled) return;

                console.error(
                    "[BlindspotMap] 신고 집계 API 호출 실패, mock 데이터로 대체합니다.",
                    err
                );

                // mock 데이터는 충북 예시만 준비돼 있음 — 다른 도는 신고 0건으로 대체
                setReportCounts(provinceSlug === "chungbuk" ? mockReportCounts : {});
                setError("실시간 신고 데이터를 불러오지 못해 예시 데이터로 표시 중입니다.");
                setIsLoading(false);

            });

        return () => {
            cancelled = true;
        };

    }, [provinceSlug]);

    // population/reportCounts가 아직 로딩 전이면 BlindspotMap의 폴리곤 재생성
    // effect가 돌지 않도록 null 유지, 둘 다 준비됐을 때만 테이블 생성
    const regions = useMemo(
        () => (population && reportCounts ? buildRegionTable(population, reportCounts) : null),
        [population, reportCounts]
    );

    return { regions, isLoading, error };

}
