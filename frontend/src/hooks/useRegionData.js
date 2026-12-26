import { useEffect, useMemo, useState } from "react";
import { getRegionReportCounts } from "../api/admin";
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
    const [attempt, setAttempt] = useState(0);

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

        const loadCounts = getRegionReportCounts(provinceNameOf(provinceSlug))
            .then(res => {

                if (!res.ok) {
                    throw new Error(`region-report-counts API status ${res.status}`);
                }

                return res.json();

            });

        Promise.all([import(`../assets/population/${provinceSlug}-population.json`), loadCounts])
            .then(([mod, data]) => {

                if (cancelled) return;

                setPopulation(mod.default);
                setReportCounts(data);
                setIsLoading(false);

            })
            .catch(err => {

                if (cancelled) return;

                console.error("[BlindspotMap] 신고 집계 불러오기 실패", err);

                setError("신고 집계를 불러오지 못했습니다.");
                setIsLoading(false);

            });

        return () => {
            cancelled = true;
        };

    }, [provinceSlug, attempt]);

    // population/reportCounts가 아직 로딩 전이면 BlindspotMap의 폴리곤 재생성
    // effect가 돌지 않도록 null 유지, 둘 다 준비됐을 때만 테이블 생성
    const regions = useMemo(
        () => (population && reportCounts ? buildRegionTable(population, reportCounts) : null),
        [population, reportCounts]
    );

    const retry = () => setAttempt(n => n + 1);

    return { regions, isLoading, error, retry };

}
