import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import "./InquiryDetailPage.css";

import {
    ArrowLeft,
    CalendarDays,
    FileText,
    User,
    Tag,
    MessageSquare,
    CircleCheck,
    Pencil,
    Trash2
} from "lucide-react";
import {
    getInquiry,
    deleteInquiry as deleteInquiryRequest,
    answerInquiry
} from "../../api/inquiries";
import { useAuth } from "../../context/AuthContext";
import { toast } from "../../utils/toast";

function InquiryDetailPage() {

    const navigate = useNavigate();
    const { id } = useParams();

    const { loginId, role } = useAuth();

    const [inquiry, setInquiry] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const [answer, setAnswer] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {

        getInquiry(id)
            .then(res => {

                if (!res.ok) {
                    throw new Error("문의 조회 실패");
                }

                return res.json();

            })
            .then(data => {

                setInquiry(data);
                setIsLoading(false);

            })
            .catch(err => {

                console.error(err);

                toast("문의를 불러올 수 없습니다.");

                navigate("/user/profile");

            });

    }, [id, navigate]);

    if (isLoading) {

        return (

            <div className="report-detail-page">

                <Navbar />

                <div className="detail-status-view">

                    <div className="detail-spinner"></div>

                    <p>불러오는 중...</p>

                </div>

                <Footer />

            </div>

        );

    }

    if (!inquiry) {

        return (

            <div className="report-detail-page">

                <Navbar />

                <div className="detail-status-view">

                    <div className="detail-status-icon">
                        !
                    </div>

                    <p>문의를 찾을 수 없습니다.</p>

                </div>

                <Footer />

            </div>

        );

    }
    const deleteInquiry = async () => {

        const ok = window.confirm("정말 삭제하시겠습니까?");

        if (!ok) {
            return;
        }

        try {

            const response = await deleteInquiryRequest(inquiry.id);

            if (!response.ok) {

                toast("삭제에 실패했습니다.");

                return;

            }

            toast("삭제되었습니다.");

            navigate("/user/profile");

        } catch (e) {

            console.error(e);

            toast("삭제 중 오류가 발생했습니다.");

        }

    };

    const submitAnswer = async () => {

        if (!answer.trim()) {

            toast("답변을 입력해주세요.");

            return;

        }

        try {

            setIsSubmitting(true);

            const response = await answerInquiry(inquiry.id, answer);

            if (!response.ok) {

                toast("답변 등록에 실패했습니다.");

                setIsSubmitting(false);

                return;

            }

            toast("답변이 등록되었습니다.");

            setInquiry({

                ...inquiry,

                answer,

                status: "답변완료"

            });

            setAnswer("");

            setIsSubmitting(false);

        } catch (e) {

            console.error(e);

            toast("오류가 발생했습니다.");

            setIsSubmitting(false);

        }

    };

    return (

        <div className="report-detail-page">

            <Navbar />

            <div className="detail-container">

                <button
                    className="detail-back-btn"
                    onClick={() => navigate(-1)}
                >
                    <ArrowLeft size={16} />
                    돌아가기
                </button>

                <header className="detail-header">

                    <span className="detail-eyebrow">
                        문의 상세
                    </span>

                    <h1 className="detail-title">
                        {inquiry.title}
                    </h1>

                    <p className="detail-date">

                        <CalendarDays size={15} />

                        {inquiry.createdAt
                            ?.replace("T", " ")
                            .substring(0, 16) || "-"}

                    </p>

                </header>

                <section className="detail-card content-section">

                    <h2 className="section-label">

                        <FileText size={18} />

                        문의 내용

                    </h2>

                    <p className="section-content">

                        {inquiry.content}

                    </p>

                </section>
                <div className="info-grid">

                    <div className="info-card">

                        <span className="info-label">

                            <User size={15} />

                            작성자

                        </span>

                        <span className="info-value">

                            {inquiry.writer}

                        </span>

                    </div>

                    <div className="info-card">

                        <span className="info-label">

                            <Tag size={15} />

                            카테고리

                        </span>

                        <span className="info-value">

                            {inquiry.category}

                        </span>

                    </div>

                    <div className="info-card">

                        <span className="info-label">

                            <CircleCheck size={15} />

                            상태

                        </span>

                        <span className="info-value">

                            {inquiry.status}

                        </span>

                    </div>

                    <div className="info-card">

                        <span className="info-label">

                            <CalendarDays size={15} />

                            작성일

                        </span>

                        <span className="info-value">

                            {inquiry.createdAt
                                ?.replace("T", " ")
                                .substring(0, 16) || "-"}

                        </span>

                    </div>

                </div>

                {/* 관리자 답변 입력 */}
                {role === "ADMIN" && inquiry.status === "대기" && (

                    <section className="detail-card content-section">

                        <h2 className="section-label">

                            <MessageSquare size={18} />

                            답변 등록

                        </h2>

                        <textarea
                            className="answer-textarea"
                            placeholder="문의에 대한 답변을 입력하세요."
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                        />

                        <div className="answer-button-wrap">

                            <button
                                className="button button-primary"
                                onClick={submitAnswer}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? "등록 중..." : "답변 등록"}
                            </button>

                        </div>

                    </section>

                )}

                {/* 등록된 답변 */}
                {inquiry.answer && (

                    <section className="detail-card answer-card">

                        <h2 className="section-label">
                            <MessageSquare size={18}/>
                            관리자 답변
                        </h2>

                        <p className="section-content">
                            {inquiry.answer}
                        </p>

                    </section>

                )}

                {inquiry.writer === loginId &&
                    inquiry.status === "대기" && (

                        <div className="action-buttons">

                            <button
                                className="button button-danger"
                                onClick={deleteInquiry}
                            >
                                <Trash2 size={17} />
                                삭제하기
                            </button>

                            <button
                                className="button button-primary"
                                onClick={() =>
                                    navigate(
                                        `/user/inquiries/${inquiry.id}/edit`
                                    )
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

export default InquiryDetailPage;