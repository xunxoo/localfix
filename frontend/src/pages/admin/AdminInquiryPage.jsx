import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import LoadError from "../../components/common/LoadError";
import InquiryToolbar from "../../components/inquiry/InquiryToolbar";
import "./AdminInquiryPage.css";

import { HelpCircle, MessageSquare } from "lucide-react";
import { getInquiries } from "../../api/inquiries";
import { useAuth } from "../../context/AuthContext";
function AdminInquiryPage() {
    const navigate = useNavigate();

    const { role } = useAuth();

    const [inquiries, setInquiries] = useState([]);
    const [loadFailed, setLoadFailed] = useState(false);

    const [keyword, setKeyword] = useState("");
    const [category, setCategory] = useState("all");
    const [sortType, setSortType] = useState("latest");
    const [visibleCount, setVisibleCount] = useState(5);

    // 관리자 권한 체크
    useEffect(() => {

        if (role !== "ADMIN") {
            navigate("/");
        }

    }, [role, navigate]);

    useEffect(() => {
        loadInquiries();
    }, []);

    useEffect(() => {
        setVisibleCount(5);
    }, [keyword, category, sortType]);

    const loadInquiries = async () => {
        try {
            const response = await getInquiries();
            if (!response.ok) {
                throw new Error();
            }

            const data = await response.json();
            setInquiries(data);
        } catch {
            setLoadFailed(true);
        }
    };

    let filteredInquiries = [...inquiries];

    if (category !== "all") {

        filteredInquiries = filteredInquiries.filter(
            inquiry => inquiry.category === category
        );

    }

    if (keyword.trim() !== "") {

        filteredInquiries = filteredInquiries.filter(
            inquiry =>
                inquiry.title.toLowerCase().includes(keyword.toLowerCase()) ||
                inquiry.content.toLowerCase().includes(keyword.toLowerCase())
        );

    }

    if (sortType === "latest") {

        filteredInquiries.sort((a, b) => b.id - a.id);

    } else if (sortType === "oldest") {

        filteredInquiries.sort((a, b) => a.id - b.id);

    } else if (sortType === "waiting") {

        filteredInquiries = filteredInquiries.filter(inquiry => inquiry.status === "대기");

    } else if (sortType === "answered") {

        filteredInquiries = filteredInquiries.filter(inquiry => inquiry.status === "답변완료");

    }

    if (role !== "ADMIN") {
        return null;
    }

    return (
        <>
            <Navbar />

            <div className="admin-inquiry-page">
                <div className="inquiry-container">

                    {/* ===========================
                            Header
                    =========================== */}
                    <div className="inquiry-header">
                        <div>
                            <h1 className="page-title">문의 관리</h1>
                            <p className="inquiry-subtitle">
                                사용자들이 남긴 문의 사항을 확인하고 관리하는 공간입니다.
                            </p>
                        </div>
                    </div>

                    {/* ===========================
                            Empty State
                    =========================== */}
                    {loadFailed && <LoadError message="문의 목록을 불러오지 못했습니다." />}

                    {!loadFailed && inquiries.length === 0 && (
                        <div className="empty-box">
                            <HelpCircle size={48} />
                            <h3>등록된 문의사항이 없습니다.</h3>
                            <p>새로운 사용자 문의가 등록되면 이곳에서 확인할 수 있습니다.</p>
                        </div>
                    )}

                    {/* ===========================
                            Toolbar
                    =========================== */}
                    {inquiries.length > 0 && (
                        <InquiryToolbar
                            keyword={keyword}
                            onKeywordChange={setKeyword}
                            category={category}
                            onCategoryChange={setCategory}
                            sortType={sortType}
                            onSortTypeChange={setSortType}
                        />
                    )}

                    {/* ===========================
                            Inquiry List (MyPage 문의 카드와 동일한 디자인)
                    =========================== */}
                    {inquiries.length > 0 && filteredInquiries.length === 0 && (
                        <div className="empty-box">
                            <HelpCircle size={48} />
                            <h3>조건에 맞는 문의가 없습니다.</h3>
                            <p>검색어나 필터를 변경해보세요.</p>
                        </div>
                    )}

                    {filteredInquiries.length > 0 && (
                        <div className="inquiry-list">
                            {filteredInquiries.slice(0, visibleCount).map((inquiry) => (
                                <div
                                    key={inquiry.id}
                                    className="inquiry-card"
                                    onClick={() => navigate(`/inquiries/${inquiry.id}`)}
                                >
                                    <div className="inquiry-icon">
                                        <MessageSquare size={34} />
                                    </div>

                                    <div className="inquiry-content">
                                        <h3 className="inquiry-title">
                                            {inquiry.title}
                                        </h3>

                                        <div className="report-badges">
                                            <span
                                                className={`status-badge ${inquiry.status}`}
                                            >
                                                {inquiry.status}
                                            </span>
                                        </div>

                                        <p className="report-category">
                                            {inquiry.category} · {inquiry.writer}
                                        </p>

                                        <p className="report-date">
                                            {inquiry.createdAt
                                                ?.replace("T", " ")
                                                .substring(0, 16) || "-"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {visibleCount < filteredInquiries.length && (
                        <div className="load-more">
                            <button
                                className="load-more-button"
                                onClick={() => setVisibleCount(visibleCount + 5)}
                            >
                                더보기
                            </button>
                        </div>
                    )}

                </div>
            </div>

            <Footer />
        </>
    );
}

export default AdminInquiryPage;