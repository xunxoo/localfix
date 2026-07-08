import { useEffect, useRef, useState } from "react";
import { regionKeyOf, validateRegionMapping } from "../../data/regionTable";
import { getDensityColor, getBlindspotColor } from "../../data/regionColors";
import { BLINDSPOT_MODE } from "../../data/blindspotMode";
import "./BlindspotMap.css";

// 도가 선택되기 전/전환 중에 보여줄 전국 중심 대략값 — 도를 고르면 바로
// 그 도의 폴리곤 bbox로 setBounds하므로 정확한 값일 필요는 없음.
const INITIAL_CENTER = { lat: 36.2, lng: 127.9 };

const DEFAULT_STROKE = { color: "#555555", weight: 2 };
const SELECTED_STROKE = { color: "#111827", weight: 4 };

function buildInfoWindowContent(region) {
    return `
        <div class="blindspot-infowindow">
            <div class="biw-title">${region.name}</div>
            <div class="biw-row">
                <span class="biw-label">인구</span>
                <span class="biw-value">${region.population.toLocaleString()}명</span>
            </div>
            <div class="biw-row">
                <span class="biw-label">신고 건수</span>
                <span class="biw-value">${region.reportCount.toLocaleString()}건</span>
            </div>
            <div class="biw-row">
                <span class="biw-label">신고율</span>
                <span class="biw-value">${region.reportRate.toFixed(2)} <span class="biw-unit">(만 명당)</span></span>
            </div>
            <div class="biw-row">
                <span class="biw-label">사각지대 여부</span>
                <span class="biw-value${region.isBlindspot ? " is-blindspot" : ""}">${region.isBlindspot ? "예" : "아니오"}</span>
            </div>
        </div>
    `;
}

// provinceSlug: 선택된 도(assets/geo/<slug>-sigun.json)
// regions: useRegionData(provinceSlug)가 만든 그 도의 시군구 데이터 테이블 (없으면 아직 로딩 중)
// mode: BLINDSPOT_MODE.DENSITY | BLINDSPOT_MODE.BLINDSPOT
// selectedRegionKey / onRegionSelect: 사이드 패널과 지도가 선택 상태를 공유하기 위한 controlled 값
function BlindspotMap({ provinceSlug, regions, mode, selectedRegionKey, onRegionSelect }) {

    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);
    const polygonsRef = useRef([]);
    const infoWindowRef = useRef(null);
    const prevSelectedRegionKeyRef = useRef(null);

    const [isMapReady, setIsMapReady] = useState(false);
    const [features, setFeatures] = useState(null);

    // 컴포넌트 파괴 시 지도 DOM 완전 삭제 (MapView.jsx와 동일한 클린업 패턴)
    useEffect(() => {
        return () => {
            if (mapContainerRef.current) {
                mapContainerRef.current.innerHTML = "";
            }
            polygonsRef.current.forEach(({ polygon }) => {
                polygon.setMap(null);
            });
            polygonsRef.current = [];
            mapRef.current = null;
            infoWindowRef.current = null;
            setIsMapReady(false);
        };
    }, []);

    // ===========================
    // 지도 생성
    // ===========================
    useEffect(() => {

        if (!window.kakao) return;

        if (!mapContainerRef.current) return;

        window.kakao.maps.load(() => {

            if (mapRef.current) return;

            mapContainerRef.current.innerHTML = "";

            const map = new window.kakao.maps.Map(
                mapContainerRef.current,
                {
                    center: new window.kakao.maps.LatLng(
                        INITIAL_CENTER.lat,
                        INITIAL_CENTER.lng
                    ),
                    level: 13
                }
            );

            mapRef.current = map;
            infoWindowRef.current = new window.kakao.maps.InfoWindow({ removable: true });
            setIsMapReady(true);

        });

    }, []);

    // ===========================
    // 선택된 도의 시군구 경계(geojson) 로드 — 도를 바꿀 때마다 새로 불러옴
    // ===========================
    useEffect(() => {

        setFeatures(null);

        if (!provinceSlug) return;

        let cancelled = false;

        import(`../../assets/geo/${provinceSlug}-sigun.json`)
            .then(mod => {
                if (!cancelled) {
                    setFeatures(mod.default.features);
                }
            });

        return () => {
            cancelled = true;
        };

    }, [provinceSlug]);

    // ===========================
    // 선택된 도의 시군구 경계 폴리곤 생성 + 색칠 + 클릭
    // (regions/features가 아직 로딩 전이면 폴리곤을 그리지 않음 — 지도만 뜨고 도형 없음)
    // ===========================
    useEffect(() => {

        if (!isMapReady) return;
        if (!mapRef.current) return;

        polygonsRef.current.forEach(({ polygon }) => {
            polygon.setMap(null);
        });

        polygonsRef.current = [];

        if (!regions || !features) return;

        const bounds = new window.kakao.maps.LatLngBounds();

        const reportCountValues = Object.values(regions).map(r => r.reportCount);
        const minCount = Math.min(...reportCountValues);
        const maxCount = Math.max(...reportCountValues);

        const reportRateValues = Object.values(regions).map(r => r.reportRate);
        const minRate = Math.min(...reportRateValues);
        const maxRate = Math.max(...reportRateValues);

        const rawNames = features.map(f => f.properties.name);

        // 폴리곤과 데이터 테이블이 서로 빠짐없이 대응되는지 확인
        validateRegionMapping(rawNames, regions);

        features.forEach(feature => {

            const rawName = feature.properties.name;
            const regionCode = feature.properties.code;
            const regionKey = regionKeyOf(rawName);
            const region = regionKey ? regions[regionKey] : null;

            const fillColor = region
                ? (mode === BLINDSPOT_MODE.DENSITY
                    ? getDensityColor(region.reportCount, minCount, maxCount)
                    : getBlindspotColor(region.reportRate, minRate, maxRate))
                : null;

            const isSelected = regionKey && regionKey === selectedRegionKey;
            const stroke = isSelected ? SELECTED_STROKE : DEFAULT_STROKE;

            // geometry.type은 전부 MultiPolygon. 여러 part가 있어도 대응되도록
            // 순회, 구멍(hole) 없이 바깥 경계만 사용.
            feature.geometry.coordinates.forEach(rings => {

                const outerRing = rings[0];

                const path = outerRing.map(([lng, lat]) => {

                    const latLng = new window.kakao.maps.LatLng(lat, lng);

                    bounds.extend(latLng);

                    return latLng;

                });

                const polygon = new window.kakao.maps.Polygon({
                    map: mapRef.current,
                    path,
                    strokeWeight: stroke.weight,
                    strokeColor: stroke.color,
                    strokeOpacity: 0.8,
                    fillColor: fillColor ?? undefined,
                    fillOpacity: fillColor ? 0.6 : 0
                });

                if (region && onRegionSelect) {
                    window.kakao.maps.event.addListener(
                        polygon,
                        "click",
                        function () {
                            onRegionSelect(regionKey);
                        }
                    );
                }

                // name/code/regionKey를 같이 들고 있어야 선택 반응 effect에서
                // 폴리곤을 지역명 기준으로 다시 찾을 수 있음
                polygonsRef.current.push({
                    name: rawName,
                    code: regionCode,
                    regionKey,
                    polygon
                });

            });

        });

        // 이미 선택된 지역이 있는 상태로 다시 그려진 경우(모드 전환 등)엔
        // 화면을 다시 도 전체로 맞추지 않고 처음 렌더처럼 유지
        if (!selectedRegionKey) {
            mapRef.current.setBounds(bounds);
        }

    }, [isMapReady, regions, features, mode]);

    // ===========================
    // 선택된 지역 반응: 하이라이트(테두리) + 카메라 이동 + 정보창
    // (지도 폴리곤 클릭이든, 사이드 패널 순위 리스트 클릭이든 동일하게 처리)
    // ===========================
    useEffect(() => {

        if (!mapRef.current) return;

        polygonsRef.current.forEach(entry => {

            const isSelected = entry.regionKey === selectedRegionKey;
            const stroke = isSelected ? SELECTED_STROKE : DEFAULT_STROKE;

            entry.polygon.setOptions({
                strokeColor: stroke.color,
                strokeWeight: stroke.weight
            });

        });

        const selectionChanged = prevSelectedRegionKeyRef.current !== selectedRegionKey;
        prevSelectedRegionKeyRef.current = selectedRegionKey;

        if (!selectionChanged) return;
        if (!selectedRegionKey) return;
        if (!regions) return;

        // 카메라 이동/정보창은 "있으면 좋은" 부차 기능 — 여기서 뭔가 실패해도
        // 위에서 이미 끝난 하이라이트 처리나 selectedRegionKey 자체(사이드 패널이
        // 읽는 값)에는 영향이 없도록 별도로 묶어서 실패를 흡수한다.
        try {

            const matching = polygonsRef.current.filter(
                entry => entry.regionKey === selectedRegionKey
            );

            if (matching.length === 0) return;

            const selectionBounds = new window.kakao.maps.LatLngBounds();

            matching.forEach(entry => {
                entry.polygon.getPath().forEach(latLng => selectionBounds.extend(latLng));
            });

            mapRef.current.setBounds(selectionBounds);

            // kakao.maps.LatLngBounds에는 getCenter()가 없음(Google Maps API와 다름) —
            // getSouthWest()/getNorthEast()로 직접 중심을 계산해야 함
            const southWest = selectionBounds.getSouthWest();
            const northEast = selectionBounds.getNorthEast();

            const center = new window.kakao.maps.LatLng(
                (southWest.getLat() + northEast.getLat()) / 2,
                (southWest.getLng() + northEast.getLng()) / 2
            );

            const region = regions[selectedRegionKey];

            if (region && infoWindowRef.current) {

                infoWindowRef.current.setContent(buildInfoWindowContent(region));
                infoWindowRef.current.setPosition(center);
                infoWindowRef.current.open(mapRef.current);

            }

        } catch (err) {

            console.warn(
                "[BlindspotMap] 선택 지역으로 카메라 이동/정보창 표시 실패 (패널 업데이트에는 영향 없음)",
                err
            );

        }

    }, [selectedRegionKey, regions]);

    return (

        <div className="blindspot-map-wrapper">

            <div
                ref={mapContainerRef}
                className="blindspot-map"
                style={{
                    width: "100%",
                    height: "500px"
                }}
            />

            {!provinceSlug && (
                <div className="blindspot-map-placeholder">
                    위에서 시/도를 선택하면 해당 지역 지도가 표시됩니다.
                </div>
            )}

        </div>

    );

}

export default BlindspotMap;
