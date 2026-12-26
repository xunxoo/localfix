import { useEffect, useRef } from "react";

// 카카오맵 지도/마커/지오코더 초기화 및 좌표-지도 동기화
export function useKakaoMap({
    containerId,
    latitude,
    longitude,
    setLatitude,
    setLongitude,
    setAddress
}) {

    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const geocoderRef = useRef(null);

    // 최초 1회 지도/마커/지오코더 생성 및 이벤트 바인딩
    useEffect(() => {

        if (!window.kakao) return;

        if (latitude === null || longitude === null) return;

        if (mapRef.current) return;

        window.kakao.maps.load(() => {

            const container = document.getElementById(containerId);

            if (!container) return;

            const options = {
                center: new window.kakao.maps.LatLng(latitude, longitude),
                level: 3
            };

            const map = new window.kakao.maps.Map(container, options);

            mapRef.current = map;

            const marker = new window.kakao.maps.Marker({
                position: map.getCenter(),
                draggable: true
            });

            marker.setMap(map);

            markerRef.current = marker;

            geocoderRef.current = new window.kakao.maps.services.Geocoder();

            // 현재 위치 주소 표시
            geocoderRef.current.coord2Address(
                longitude,
                latitude,
                function (result, status) {

                    if (status === window.kakao.maps.services.Status.OK) {

                        const road = result[0].road_address;
                        const jibun = result[0].address;

                        setAddress(
                            road
                                ? road.address_name
                                : jibun.address_name
                        );
                    }
                }
            );

            // 지도 클릭
            window.kakao.maps.event.addListener(
                map,
                "click",
                function (mouseEvent) {

                    const latlng = mouseEvent.latLng;

                    marker.setPosition(latlng);

                    map.panTo(latlng);

                    const lat = latlng.getLat();
                    const lng = latlng.getLng();

                    setLatitude(lat);
                    setLongitude(lng);

                    geocoderRef.current.coord2Address(
                        lng,
                        lat,
                        function (result, status) {

                            if (status === window.kakao.maps.services.Status.OK) {

                                const road = result[0].road_address;
                                const jibun = result[0].address;

                                setAddress(
                                    road
                                        ? road.address_name
                                        : jibun.address_name
                                );
                            }
                        }
                    );

                }
            );

            // 마커 드래그
            window.kakao.maps.event.addListener(
                marker,
                "dragend",
                function () {

                    const pos = marker.getPosition();

                    const lat = pos.getLat();
                    const lng = pos.getLng();

                    setLatitude(lat);
                    setLongitude(lng);

                    geocoderRef.current.coord2Address(
                        lng,
                        lat,
                        function (result, status) {

                            if (status === window.kakao.maps.services.Status.OK) {

                                const road = result[0].road_address;
                                const jibun = result[0].address;

                                setAddress(
                                    road
                                        ? road.address_name
                                        : jibun.address_name
                                );
                            }
                        }
                    );

                }
            );

        });

    }, [latitude, longitude, containerId, setLatitude, setLongitude, setAddress]);

    // 좌표가 외부에서(검색/현재위치) 바뀔 때 지도/마커/주소 동기화
    useEffect(() => {

        if (!mapRef.current) return;
        if (!markerRef.current) return;
        if (!geocoderRef.current) return;
        if (latitude === null || longitude === null) return;

        const position = new window.kakao.maps.LatLng(
            latitude,
            longitude
        );

        // 마커 이동
        markerRef.current.setPosition(position);

        // 지도 이동
        mapRef.current.panTo(position);

        // 주소 변경
        geocoderRef.current.coord2Address(
            longitude,
            latitude,
            function (result, status) {

                if (status === window.kakao.maps.services.Status.OK) {

                    const road = result[0].road_address;
                    const jibun = result[0].address;

                    setAddress(
                        road
                            ? road.address_name
                            : jibun.address_name
                    );

                }

            }
        );

    }, [latitude, longitude, setAddress]);

}
