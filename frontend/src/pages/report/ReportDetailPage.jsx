import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import {
    getReport,
    deleteReport as deleteReportRequest,
    updateReportStatus
} from "../../api/reports";
import { useAuth } from "../../context/AuthContext";
import ReportImage from "../../components/common/ReportImage";
import "./ReportDetailPage.css";

import {
    ArrowLeft,
    CalendarDays,
    FileText,
    Image,
    User,
    Tag,
    Flag,
    Building2,
    MapPin,
    Pencil,
    Trash2,
    RefreshCw
} from "lucide-react";
import { toast } from "../../utils/toast";

const REPORT_STATUSES = ["접수", "처리중", "처리완료"];

function ReportDetailPage() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [report, setReport] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const { loginId, role } = useAuth();

    const [statusInput, setStatusInput] = useState("");
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

    useEffect(() => {
        getReport(id)
            .then(res => res.json())
            .then(data => {
                setReport(data);
                setStatusInput(data.status);
                setIsLoading(false);
            });
    }, [id]);

    const changeStatus = async () => {

        if (statusInput === report.status) {
            return;
        }

        setIsUpdatingStatus(true);

        try {

            const response = await updateReportStatus(report.id, statusInput);

            if (!response.ok) {

                toast(`상태 변경 실패 (${response.status})`);

                return;

            }

            setReport({ ...report, status: statusInput });

            toast("상태가 변경되었습니다.");

        } catch (e) {

            console.error(e);

            toast("상태 변경 중 오류가 발생했습니다.");

        } finally {

            setIsUpdatingStatus(false);

        }

    };

    if (isLoading) {
        return (
            <div className="report-detail-page">
                <Navbar />
                <div className="detail-status-view">
                    <div className="detail-spinner" />
                    <p>불러오는 중...</p>
                </div>
                <Footer />
            </div>
        );
    }

    if (!report) {
        return (
            <div className="report-detail-page">
                <Navbar />
                <div className="detail-status-view">
                    <div className="detail-status-icon">!</div>
                    <p>신고를 찾을 수 없습니다.</p>
                </div>
                <Footer />
            </div>
        );
    }

    const deleteReport = async () => {

        const ok = window.confirm("정말 삭제하시겠습니까?");

        if (!ok) {
            return;
        }

        try {

            const response = await deleteReportRequest(report.id);

            if (!response.ok) {

                toast(`삭제 실패 (${response.status})`);

                return;

            }

            toast("삭제되었습니다.");

            navigate("/user/profile");

        } catch (e) {

            console.error(e);

            toast("삭제 중 오류가 발생했습니다.");

        }

    };

    return (
        <div className="report-detail-page">
            <Navbar />

            <div className="detail-container">

                {/* Top bar */}
                <button className="detail-back-btn" onClick={() => navigate(-1)}>
                    <ArrowLeft size={16} /> 돌아가기
                </button>

                {/* Header */}
                <header className="detail-header">
                    <span className="detail-eyebrow">신고 상세</span>
                    <h1 className="detail-title">{report.title}</h1>
                    <div className="report-badges">
                        <span className={`status-badge ${report.status}`}>{report.status}</span>
                        <span className="score-badge">위험도 {report.scoreLabel}</span>
                    </div>
                    <p className="detail-date">
                        <CalendarDays size={15} />
                        {report.createdAt?.replace("T", " ").substring(0, 16) || "-"}
                    </p>
                </header>

                {/* 등록된 이미지 (신고 수정 페이지와 동일한 .image-preview-box 재사용) */}
                {report.imageUrl && (
                    <section className="detail-card">
                        <h2 className="section-label">
                            <Image size={18} /> 등록된 이미지
                        </h2>
                        <div className="image-preview-box">
                            <ReportImage
                                fileName={report.imageUrl}
                                alt="신고 이미지"
                            />
                        </div>
                    </section>
                )}

                {/* Report Content */}
                <section className="detail-card content-section">
                    <h2 className="section-label">
                        <FileText size={18} /> 신고 내용
                    </h2>
                    <p className="section-content">{report.content}</p>
                </section>

                {/* Report Info Grid */}
                <div className="info-grid">
                    <div className="info-card">
                        <span className="info-label"><User size={15} /> 작성자</span>
                        <span className="info-value">{report.writer}</span>
                    </div>
                    <div className="info-card">
                        <span className="info-label"><Tag size={15} /> 카테고리</span>
                        <span className="info-value">{report.category}</span>
                    </div>
                    <div className="info-card">
                        <span className="info-label"><Flag size={15} /> 우선순위</span>
                        <span className="info-value">{report.priority}</span>
                    </div>
                    <div className="info-card">
                        <span className="info-label"><Building2 size={15} /> 담당부서</span>
                        <span className="info-value">{report.department}</span>
                    </div>
                    <div className="info-card info-card-full">
                        <span className="info-label"><MapPin size={15} /> 주소</span>
                        <span className="info-value">{report.address}</span>
                    </div>
                </div>

                {/* 상태 변경 (관리자 전용) */}
                {role === "ADMIN" && (
                    <section className="detail-card">
                        <div className="status-update-row">
                            <h2 className="section-label">
                                <RefreshCw size={18} /> 상태 변경
                            </h2>
                            {report.status === "처리완료" ? (
                                <p className="status-locked-message">
                                    처리완료된 신고는 상태를 변경할 수 없습니다.
                                </p>
                            ) : (
                                <div className="status-update-controls">
                                    <select
                                        value={statusInput}
                                        onChange={(e) => setStatusInput(e.target.value)}
                                    >
                                        {REPORT_STATUSES.map((s) => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                    <button
                                        type="button"
                                        className="button button-primary"
                                        onClick={changeStatus}
                                        disabled={isUpdatingStatus || statusInput === report.status}
                                    >
                                        {isUpdatingStatus ? "변경 중..." : "변경"}
                                    </button>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* Action Buttons */}
                {report.writer === loginId && report.status === "접수" && (
                    <div className="action-buttons">
                        <button
                            className="button button-danger"
                            onClick={deleteReport}
                        >
                            <Trash2 size={17} /> 삭제하기
                        </button>
                        <button
                            className="button button-primary"
                            onClick={() => navigate(`/user/reports/${report.id}/edit`)}
                        >
                            <Pencil size={17} /> 수정하기
                        </button>
                    </div>
                )}
            </div>

            <Footer />
        </div>
    );
}

export default ReportDetailPage;
