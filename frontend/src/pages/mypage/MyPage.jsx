import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import LoadError from "../../components/common/LoadError";
import ProfileCard from "../../components/mypage/ProfileCard";
import MyReportList from "../../components/mypage/MyReportList";
import MyInquiryList from "../../components/mypage/MyInquiryList";

import "./MyPage.css";

import { useAuth } from "../../context/AuthContext";
import { useMyActivity } from "../../hooks/useMyActivity";

function MyPage() {

    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const { reports, inquiries, user, failed } = useMyActivity(isAuthenticated);

    const [tab, setTab] = useState("report");

    useEffect(() => {

        if (isAuthenticated) return;

        const result = window.confirm(
            "로그인 후 이용 가능한 서비스입니다.\n로그인 페이지로 이동하시겠습니까?"
        );

        navigate(result ? "/login" : "/");

    }, [isAuthenticated, navigate]);

    const processingCount = reports.filter(r => r.status === "처리중").length;
    const completedCount = reports.filter(r => r.status === "처리완료").length;

    return (

        <div className="mypage">

            <Navbar />

            <main className="mypage-main">

                <div className="mypage-container">

                    <section className="mypage-header fade-up">
                        <h1>마이페이지</h1>
                        <p>내가 작성한 신고와 문의를 한 곳에서 관리할 수 있습니다.</p>
                    </section>

                    <ProfileCard
                        user={user}
                        reports={reports}
                        inquiries={inquiries}
                        failed={failed}
                        processingCount={processingCount}
                        completedCount={completedCount}
                    />

                    <section className="mypage-content fade-up">

                        <div className="mypage-tabs">

                            <button
                                className={`tab-btn ${tab === "report" ? "active" : ""}`}
                                onClick={() => setTab("report")}
                            >
                                내 신고
                            </button>

                            <button
                                className={`tab-btn ${tab === "inquiry" ? "active" : ""}`}
                                onClick={() => setTab("inquiry")}
                            >
                                내 문의
                            </button>

                        </div>

                        <div className="list-wrapper">

                            {failed[tab === "report" ? "reports" : "inquiries"] ? (
                                <LoadError
                                    message={`${tab === "report" ? "신고" : "문의"} 목록을 불러오지 못했습니다.`}
                                />
                            ) : tab === "report" ? (
                                <MyReportList
                                    reports={reports}
                                    onCardClick={(id) => navigate(`/reports/${id}`)}
                                />
                            ) : (
                                <MyInquiryList
                                    inquiries={inquiries}
                                    onCardClick={(id) => navigate(`/inquiries/${id}`)}
                                />
                            )}

                        </div>

                    </section>

                </div>

            </main>

            <Footer />

        </div>

    );

}

export default MyPage;
