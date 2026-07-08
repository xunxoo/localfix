import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import BlindspotMap from "../../components/admin/BlindspotMap";
import BlindspotModeToggle from "../../components/admin/BlindspotModeToggle";
import BlindspotProvinceSelector from "../../components/admin/BlindspotProvinceSelector";
import BlindspotLegend from "../../components/admin/BlindspotLegend";
import BlindspotSelectedRegionCard from "../../components/admin/BlindspotSelectedRegionCard";
import BlindspotRegionRankingCard from "../../components/admin/BlindspotRegionRankingCard";

import { useAuth } from "../../context/AuthContext";
import { useRegionData } from "../../hooks/useRegionData";
import { BLINDSPOT_MODE } from "../../data/blindspotMode";

import "./AdminBlindspotMapPage.css";

function AdminBlindspotMapPage() {

    const navigate = useNavigate();

    const { role } = useAuth();

    const [provinceSlug, setProvinceSlug] = useState(null);
    const { regions, isLoading, error } = useRegionData(provinceSlug);

    const [mode, setMode] = useState(BLINDSPOT_MODE.DENSITY);
    const [selectedRegionKey, setSelectedRegionKey] = useState(null);

    const handleProvinceChange = (slug) => {
        setProvinceSlug(slug);
        setSelectedRegionKey(null);
    };

    useEffect(() => {

        if (role !== "ADMIN") {
            navigate("/");
        }

    }, [role, navigate]);

    if (role !== "ADMIN") {
        return null;
    }

    return (

        <>

            <Navbar />

            <div className="admin-blindspot-page">

                <div className="admin-blindspot-container">

                    <div className="admin-blindspot-header">

                        <h1 className="page-title">
                            사각지대 분석
                        </h1>

                        <p className="report-subtitle">
                            신고가 많은 곳이 아니라, 인구 대비 신고가 유독 적어
                            사각지대일 가능성이 높은 지역을 찾는 공간입니다.
                        </p>

                    </div>

                    <div className="admin-blindspot-layout">

                        <div className="admin-blindspot-map-panel">

                            <BlindspotProvinceSelector
                                provinceSlug={provinceSlug}
                                onProvinceChange={handleProvinceChange}
                            />

                            <BlindspotModeToggle
                                mode={mode}
                                onModeChange={setMode}
                            />

                            {provinceSlug && isLoading && (
                                <p className="blindspot-data-status">
                                    신고 데이터를 불러오는 중...
                                </p>
                            )}

                            {provinceSlug && !isLoading && error && (
                                <p className="blindspot-data-status error">
                                    {error}
                                </p>
                            )}

                            <BlindspotMap
                                provinceSlug={provinceSlug}
                                regions={regions}
                                mode={mode}
                                selectedRegionKey={selectedRegionKey}
                                onRegionSelect={setSelectedRegionKey}
                            />

                            <BlindspotLegend mode={mode} />

                        </div>

                        <div className="admin-blindspot-side-panel">

                            <BlindspotSelectedRegionCard
                                regions={regions}
                                selectedRegionKey={selectedRegionKey}
                                mode={mode}
                            />

                            <BlindspotRegionRankingCard
                                regions={regions}
                                mode={mode}
                                selectedRegionKey={selectedRegionKey}
                                onSelect={setSelectedRegionKey}
                            />

                        </div>

                    </div>

                </div>

            </div>

            <Footer />

        </>

    );

}

export default AdminBlindspotMapPage;
