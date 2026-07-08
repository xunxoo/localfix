import { useEffect, useRef, useState } from "react";
import "./MapView.css";

function MapView({
                     reports = [],
                     onMarkerClick,
                     selectedReport
                 }) {

    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);
    const markersRef = useRef([]);

    // 1. 지도가 로드되어 객체가 준비되었는지 확인하는 상태 (이펙트 순서 제어용)
    const [isMapReady, setIsMapReady] = useState(false);

    // 2. 부모가 넘겨주는 클릭 함수가 바뀌어도 마커가 싹 지워지지 않도록 useRef로 고정
    const onMarkerClickRef = useRef(onMarkerClick);
    useEffect(() => {
        onMarkerClickRef.current = onMarkerClick;
    }, [onMarkerClick]);

    // 3. reports 배열의 참조값이 바뀌어도 안의 알맹이(id, 좌표)가 같으면 마커 생성을 패스하도록 키 생성
    const reportsKey = reports.map(r => `${r.id}-${r.latitude}-${r.longitude}`).join(",");

    // ==========================================
    // ⭐ [수정] 컴포넌트 파괴 시 지도 DOM 완전 삭제 (독립된 클린업)
    // ==========================================
    useEffect(() => {
        return () => {
            // 카카오맵 찌꺼기(HTML)를 지워 렉/겹침 현상 방지
            if (mapContainerRef.current) {
                mapContainerRef.current.innerHTML = "";
            }
            // 기존 마커들 참조 해제
            markersRef.current.forEach(marker => {
                marker.setMap(null);
            });
            markersRef.current = [];
            mapRef.current = null;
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

            // React Strict Mode 버그 대응: 맵 컨테이너를 한 번 더 확실히 비움
            mapContainerRef.current.innerHTML = "";

            const map = new window.kakao.maps.Map(
                mapContainerRef.current,
                {
                    center: new window.kakao.maps.LatLng(
                        36.35,
                        127.85
                    ),
                    level: 13
                }
            );

            mapRef.current = map;
            setIsMapReady(true); // 지도 준비 완료 설정

        });

    }, []);

    // ===========================
    // 마커 생성 (렉 제거 튜닝 완료)
    // ===========================
    useEffect(() => {

        if (!mapRef.current) return;

        // 기존 마커 제거
        markersRef.current.forEach(marker => {
            marker.setMap(null);
        });

        markersRef.current = [];

        reports.forEach(report => {

            if (
                report.latitude == null ||
                report.longitude == null
            ) {
                return;
            }

            const marker = new window.kakao.maps.Marker({
                map: mapRef.current,
                position: new window.kakao.maps.LatLng(
                    Number(report.latitude),
                    Number(report.longitude)
                )
            });

            window.kakao.maps.event.addListener(
                marker,
                "click",
                () => {
                    // 고정된 Ref를 통해 최신 onMarkerClick 함수 실행
                    if (onMarkerClickRef.current) {
                        onMarkerClickRef.current(report);
                    }
                }
            );

            markersRef.current.push(marker);

        });

        // 4. 의존성 배열에서 변동성이 큰 객체들을 빼고, 실제 지도 준비 상태와 정제된 데이터 키만 감시합니다.
    }, [isMapReady, reportsKey]);

    // ===========================
    // 선택된 신고 위치로 이동
    // ===========================
    useEffect(() => {

        if (!mapRef.current) return;

        if (!selectedReport) return;

        if (
            selectedReport.latitude == null ||
            selectedReport.longitude == null
        ) {
            return;
        }

        const moveLatLng = new window.kakao.maps.LatLng(
            Number(selectedReport.latitude),
            Number(selectedReport.longitude)
        );

        mapRef.current.panTo(moveLatLng);

    }, [selectedReport]);

    return (

        <div className="map-wrapper">

            <div
                ref={mapContainerRef}
                className="map"
                style={{
                    width: "100%",
                    height: "500px"
                }}
            />

        </div>

    );

}

export default MapView;