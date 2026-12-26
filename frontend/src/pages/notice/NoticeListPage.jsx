import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import LoadError from "../../components/common/LoadError";

import "./NoticeListPage.css";

import {
    Bell,
    Megaphone,
    Plus
} from "lucide-react";
import { getNotices } from "../../api/notices";
import { useAuth } from "../../context/AuthContext";
function NoticeListPage() {

    const navigate = useNavigate();

    const { role } = useAuth();

    const [notices, setNotices] = useState([]);
    const [loadFailed, setLoadFailed] = useState(false);
    const [visibleCount, setVisibleCount] = useState(5);

    useEffect(() => {
        loadNotices();
    }, []);

    const loadNotices = async () => {

        try {

            const response = await getNotices();

            if (!response.ok) {
                throw new Error();
            }

            const data = await response.json();

            setNotices(data);

        } catch {

            setLoadFailed(true);

        }

    };

    return (

        <>

            <Navbar />

            <div className="notice-page">

                <div className="notice-container">

                    {/* ===========================
                            Header
                    =========================== */}

                    <div className="notice-header">

                        <div>

                            <h1 className="page-title">
                                공지사항
                            </h1>

                            <p className="notice-subtitle">
                                LocalFix의 새로운 소식과 서비스 안내를
                                확인해보세요.
                            </p>

                        </div>

                        {
                            role === "ADMIN" && (

                                <button
                                    className="write-btn"
                                    onClick={() =>
                                        navigate("/admin/notices/new")
                                    }
                                >

                                    <Plus size={18} />

                                    공지 작성

                                </button>

                            )
                        }

                    </div>

                    {/* ===========================
                            Empty
                    =========================== */}

                    {loadFailed && <LoadError message="공지를 불러오지 못했습니다." />}

                    {
                        !loadFailed && notices.length === 0 && (

                            <div className="empty-box">

                                <Bell size={48} />

                                <h3>

                                    등록된 공지사항이 없습니다.

                                </h3>

                                <p>

                                    새로운 공지가 등록되면
                                    이곳에서 확인할 수 있습니다.

                                </p>

                            </div>

                        )

                    }

                    {/* ===========================
                            Notice List
                    =========================== */}

                    <div className="notice-list">

                        {

                            notices.slice(0, visibleCount).map((notice) => (

                                <div
                                    key={notice.id}
                                    className="notice-card"
                                    onClick={() =>
                                        navigate(`/notices/${notice.id}`)
                                    }
                                >

                                    <div className="notice-icon">
                                        <Megaphone size={34} />
                                    </div>

                                    <div className="notice-info">

                                        <h2 className="notice-title">

                                            {notice.title}

                                        </h2>

                                        {
                                            notice.pinned && (

                                                <div className="report-badges">

                                                    <span className="pin-badge">

                                                        중요

                                                    </span>

                                                </div>

                                            )
                                        }

                                        <p className="notice-preview">
                                            {

                                                notice.content.length > 110

                                                    ? notice.content.substring(0, 110) + "..."

                                                    : notice.content

                                            }

                                        </p>

                                        <p className="notice-date">

                                            {

                                                notice.createdAt

                                                    ? notice.createdAt
                                                        .replace("T", " ")
                                                        .substring(0, 16)

                                                    : "-"

                                            }

                                        </p>

                                    </div>

                                </div>

                            ))

                        }

                    </div>

                    {

                        visibleCount < notices.length && (

                            <div className="load-more">
                                <button
                                    className="load-more-button"
                                    onClick={() => setVisibleCount(visibleCount + 5)}
                                >
                                    더보기
                                </button>
                            </div>

                        )

                    }

                </div>

            </div>

            <Footer />

        </>

    );

}

export default NoticeListPage;