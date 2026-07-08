import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import "./AdminMyPage.css";
import defaultProfile from "../../assets/default-profile.png";

import { FileText, Calendar, Clock3, CheckCircle2 } from "lucide-react";

import { getReports } from "../../api/reports";
import { getInquiries } from "../../api/inquiries";
import { getMyInfo } from "../../api/users";
import { useAuth } from "../../context/AuthContext";

function AdminMyPage() {

    const navigate = useNavigate();
    const { role } = useAuth();

    // 기존 상태 유지
    const [reports, setReports] = useState([]);
    const [inquiries, setInquiries] = useState([]);
    const [user, setUser] = useState(null);

    useEffect(() => {

        if (role !== "ADMIN") {
            alert("관리자만 접근 가능합니다.");
            navigate("/");
            return;
        }

        loadReports();
        loadInquiries();

        getMyInfo()
            .then(res => {

                if (!res.ok) {
                    throw new Error("회원정보 조회 실패");
                }

                return res.json();

            })
            .then(data => setUser(data))
            .catch(console.error);

    }, [navigate, role]);

    const loadReports = async () => {
        const response = await getReports();
        const data = await response.json();
        setReports(data);
    };

    const loadInquiries = async () => {

        const response = await getInquiries();

        const data = await response.json();

        setInquiries(data);

    };

    // 기존 변수들 (화면엔 안 그리지만 로직 유지를 위해 남겨둠)
    const receivedCount = reports.filter(r => r.status === "접수").length;
    const processingCount = reports.filter(r => r.status === "처리중").length;
    const completedCount = reports.filter(r => r.status === "처리완료").length;
    const waitingInquiryCount = inquiries.filter(i => i.status === "대기").length;
    const answeredInquiryCount = inquiries.filter(i => i.status === "답변완료").length;

    // 프로필 옆 요약 카드용 지표
    const totalReportCount = reports.length;

    const isToday = (dateStr) => {

        if (!dateStr) return false;

        const date = new Date(dateStr);
        const now = new Date();

        return date.getFullYear() === now.getFullYear()
            && date.getMonth() === now.getMonth()
            && date.getDate() === now.getDate();

    };

    const todayReportCount = reports.filter(r => isToday(r.createdAt)).length;
    const completedRate = totalReportCount > 0 ? (completedCount / totalReportCount) * 100 : 0;

    return (
        <div className="admin-mypage">
            <Navbar />

            {/* ===========================
                Hero
            =========================== */}
            <section className="admin-hero">
                <div className="admin-hero-content">
                    <h1 className="admin-hero-title">관리자 대시보드</h1>
                    <p className="admin-hero-description">AI 기술을 활용한 플랫폼 현황을 한눈에 관리하세요.</p>
                </div>
            </section>

            {/* ===========================
                Profile
            =========================== */}
            <section className="admin-section">
                <div className="admin-profile-card">

                    {user ? (
                        <div className="admin-profile-top">

                            <div className="admin-profile-header">
                                <div className="admin-avatar">
                                    <img src={defaultProfile} alt="관리자 프로필" />
                                </div>
                                <div className="admin-profile-info">
                                    <h2 className="admin-name">{user.name}</h2>
                                    <p className="admin-email">{user.email}</p>
                                    <div className="admin-role">관리자</div>
                                </div>
                            </div>

                            <div className="admin-profile-summary">
                                <div className="admin-summary-card">
                                    <FileText size={20} />
                                    <div>
                                        <small>총 신고</small>
                                        <strong>{totalReportCount}</strong>
                                    </div>
                                </div>
                                <div className="admin-summary-card">
                                    <Calendar size={20} />
                                    <div>
                                        <small>오늘 신고</small>
                                        <strong>{todayReportCount}</strong>
                                    </div>
                                </div>
                                <div className="admin-summary-card">
                                    <Clock3 size={20} />
                                    <div>
                                        <small>처리중</small>
                                        <strong>{processingCount}</strong>
                                    </div>
                                </div>
                                <div className="admin-summary-card">
                                    <CheckCircle2 size={20} />
                                    <div>
                                        <small>처리완료율</small>
                                        <strong>{completedRate.toFixed(1)}%</strong>
                                    </div>
                                </div>
                            </div>

                        </div>
                    ) : (
                        <div className="admin-profile-loading">
                            관리자 정보를 불러오는 중...
                        </div>
                    )}

                </div>
            </section>

            <Footer />
        </div>
    );
}

export default AdminMyPage;