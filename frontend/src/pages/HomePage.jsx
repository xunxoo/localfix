import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import MapView from "../components/report/MapView";
import StatisticsCards from "../components/report/StatisticsCards";
import ReportToolbar from "../components/report/ReportToolbar";
import ReportList from "../components/report/ReportList";
import LoadError from "../components/common/LoadError";
import NoticePopup from "../components/notice/NoticePopup";

import "./HomePage.css";
import Footer from "../components/layout/Footer";
import { useReports } from "../hooks/useReports";
import { useNoticePopup } from "../hooks/useNoticePopup";

function HomePage() {

    const navigate = useNavigate();

    const {
        reports,
        loadFailed,
        filteredReports,
        keyword,
        setKeyword,
        category,
        setCategory,
        sortType,
        setSortType,
        visibleCount,
        setVisibleCount
    } = useReports();

    const { popupNotice, showPopup, closePopup, hideToday } = useNoticePopup();

    const [selectedReportId, setSelectedReportId] = useState(null);

    // ===========================
    // 지도 마커 클릭
    // ===========================

    const handleMarkerClick = (report) => {

        setSelectedReportId(report.id);

        const reportIndex =
            filteredReports.findIndex(
                r => r.id === report.id
            );

        if (reportIndex >= visibleCount) {

            setVisibleCount(

                Math.min(

                    reportIndex + 5,

                    filteredReports.length

                )

            );

        }

        setTimeout(() => {

            document

                .getElementById(`report-${report.id}`)

                ?.scrollIntoView({

                    behavior: "smooth",

                    block: "center"

                });

        }, 150);

        setTimeout(() => {

            setSelectedReportId(null);

        }, 2000);

    };

    return (

        <div className="home">

            <Navbar />

            {showPopup && popupNotice && (

                <NoticePopup
                    notice={popupNotice}
                    onClose={closePopup}
                    onHideToday={hideToday}
                />

            )}
            {/* =======================
                    HERO
            ======================== */}

            <section className="hero">

                <div className="hero-content">

                    <span className="hero-badge">

                        AI 기반 지역 문제 신고

                    </span>

                    <h1 className="hero-title">

                        사진 한 장으로,<br />

                        우리 동네 문제를<br />

                        바로 신고하세요

                    </h1>

                </div>

            </section>

            {/* =======================
                    통계
            ======================== */}

            <StatisticsCards reports={reports} loadFailed={loadFailed} />

            {/* =======================
                    지도
            ======================== */}

            <section id="map-section" className="map-section">

                <div className="section-title">

                    <h2>

                        실시간 신고 지도

                    </h2>

                    <p>

                        우리 동네 신고 현황을
                        한눈에 확인하세요.

                    </p>

                </div>

                <div className="map-card">

                    <MapView

                        reports={filteredReports}

                        onMarkerClick={handleMarkerClick}

                    />

                </div>

            </section>

            {/* =======================
                    최근 신고
            ======================== */}

            <section id="report-section" className="report-section">

                <div className="section-title">

                    <h2>

                        최근 신고

                    </h2>

                    <p>

                        최근 등록된 신고를
                        확인해보세요.

                    </p>

                </div>

                <ReportToolbar
                    keyword={keyword}
                    onKeywordChange={setKeyword}
                    category={category}
                    onCategoryChange={setCategory}
                    sortType={sortType}
                    onSortTypeChange={setSortType}
                />

                {loadFailed ? (
                    <LoadError message="신고 목록을 불러오지 못했습니다." />
                ) : (
                    <ReportList
                        reports={filteredReports}
                        visibleCount={visibleCount}
                        selectedReportId={selectedReportId}
                        onCardClick={(id) => navigate(`/reports/${id}`)}
                        onLoadMore={() => setVisibleCount(visibleCount + 5)}
                    />
                )}

            </section>

            <Footer />

        </div>

    );

}

export default HomePage;
