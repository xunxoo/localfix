import { MapPin } from "lucide-react";
import { useKakaoMap } from "../hooks/useKakaoMap";

const MAP_CONTAINER_ID = "report-map";

export default function LocationPicker({
    keyword,
    onKeywordChange,
    onSearch,
    address,
    onAddressChange,
    latitude,
    longitude,
    setLatitude,
    setLongitude,
    setAddress,
    onMoveToCurrentLocation
}) {

    useKakaoMap({
        containerId: MAP_CONTAINER_ID,
        latitude,
        longitude,
        setLatitude,
        setLongitude,
        setAddress
    });

    return (

        <div className="form-section">

            <label className="section-label">
                위치
            </label>

            <div className="place-search-row">

                <input
                    className="place-search-input"
                    type="text"
                    placeholder="장소 검색 (예: 강남역)"
                    value={keyword}
                    onChange={(e) => onKeywordChange(e.target.value)}
                    onKeyDown={(e) => {

                        if (e.key === "Enter") {

                            e.preventDefault();

                            onSearch();

                        }

                    }}
                />

                <button
                    type="button"
                    className="place-search-btn primary-btn"
                    onClick={onSearch}
                >
                    검색
                </button>

            </div>

            <div className="input-with-icon">

                <MapPin size={18} className="geo-icon" />

                <input
                    className="input-field icon-padding"
                    type="text"
                    placeholder="주소"
                    value={address}
                    onChange={(e) => onAddressChange(e.target.value)}
                />

            </div>

            <div id={MAP_CONTAINER_ID} className="mock-map-area"></div>

            <div className="map-button-row">

                <button
                    type="button"
                    className="current-location-btn primary-btn"
                    onClick={onMoveToCurrentLocation}
                >
                    현재 위치
                </button>

            </div>

        </div>

    );
}
