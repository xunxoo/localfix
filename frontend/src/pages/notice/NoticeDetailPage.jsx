import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

import "./NoticeDetailPage.css";

import {
    ArrowLeft,
    CalendarDays,
    FileText,
    User,
    Pencil,
    Trash2
} from "lucide-react";
import { getNotice, deleteNotice as deleteNoticeRequest } from "../../api/notices";
import { useAuth } from "../../context/AuthContext";
import { toast } from "../../utils/toast";

function NoticeDetailPage() {

    const { id } = useParams();
    const navigate = useNavigate();

    const { role } = useAuth();

    const [notice, setNotice] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {

        getNotice(id)
            .then(res => {

                if (!res.ok) {
                    throw new Error("공지를 불러오지 못했습니다.");
                }

                return res.json();

            })
            .then(data => {

                setNotice(data);
                setIsLoading(false);

            })
            .catch(error => {

                console.error(error);

                toast("공지를 불러오지 못했습니다.");

                navigate("/notices");

            });

    }, [id, navigate]);

    const deleteNotice = async () => {

        const ok = window.confirm("정말 삭제하시겠습니까?");

        if (!ok) {
            return;
        }

        try {

            const response = await deleteNoticeRequest(id);

            if (!response.ok) {
                throw new Error();
            }

            toast("삭제되었습니다.");

            navigate("/notices");

        } catch {

            toast("삭제에 실패했습니다.");

        }

    };

    if (isLoading) {

        return (

            <div className="report-detail-page notice-detail-page">

                <Navbar />

                <div className="detail-status-view">

                    <div className="detail-spinner"></div>

                    <p>불러오는 중...</p>

                </div>

                <Footer />

            </div>

        );

    }

    if (!notice) {

        return (

            <div className="report-detail-page notice-detail-page">

                <Navbar />

                <div className="detail-status-view">

                    <div className="detail-status-icon">
                        !
                    </div>

                    <p>공지를 찾을 수 없습니다.</p>

                </div>

                <Footer />

            </div>

        );

    }

    return (

        <div className="report-detail-page notice-detail-page">

            <Navbar />

            <div className="detail-container">

                <button
                    className="detail-back-btn"
                    onClick={() => navigate("/notices")}
                >
                    <ArrowLeft size={16} />
                    목록으로
                </button>

                <header className="detail-header">

                    <span className="detail-eyebrow">
                        공지 상세
                    </span>

                    <h1 className="detail-title">
                        {notice.title}
                    </h1>

                    <p className="detail-date">

                        <CalendarDays size={15} />

                        {notice.createdAt
                            ?.replace("T", " ")
                            .substring(0, 16) || "-"}

                    </p>

                </header>

                <section className="detail-card content-section">

                    <h2 className="section-label">

                        <FileText size={18} />

                        공지 내용

                    </h2>

                    <p className="section-content">

                        {notice.content}

                    </p>

                </section>

                <div className="info-grid">

                    <div className="info-card">

                        <span className="info-label">

                            <User size={15} />

                            작성자

                        </span>

                        <span className="info-value">

                            {notice.writer}

                        </span>

                    </div>

                    <div className="info-card">

                        <span className="info-label">

                            <CalendarDays size={15} />

                            작성일

                        </span>

                        <span className="info-value">

                            {notice.createdAt
                                ?.replace("T", " ")
                                .substring(0, 16) || "-"}

                        </span>

                    </div>

                </div>

                {role === "ADMIN" && (

                    <div className="action-buttons">

                        <button
                            className="button button-danger"
                            onClick={deleteNotice}
                        >
                            <Trash2 size={17} />
                            삭제하기
                        </button>

                        <button
                            className="button button-primary"
                            onClick={() =>
                                navigate(`/admin/notices/${id}/edit`)
                            }
                        >
                            <Pencil size={17} />
                            수정하기
                        </button>

                    </div>

                )}

            </div>

            <Footer />

        </div>

    );

}

export default NoticeDetailPage;