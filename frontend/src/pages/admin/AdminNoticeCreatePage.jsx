import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

import "./AdminNoticeCreatePage.css";
import { createNotice as createNoticeRequest } from "../../api/notices";
import { useAuth } from "../../context/AuthContext";

function AdminNoticeCreatePage() {

    const navigate = useNavigate();

    const { role, logout } = useAuth();

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [pinned, setPinned] = useState(false);
    const [popup, setPopup] = useState(false);

    if (role !== "ADMIN") {

        alert("관리자만 접근 가능합니다.");
        navigate("/");

        return null;
    }

    const createNotice = async () => {

        if (!title.trim()) {
            alert("제목을 입력해주세요.");
            return;
        }

        if (!content.trim()) {
            alert("내용을 입력해주세요.");
            return;
        }

        const response = await createNoticeRequest({
            title,
            content,
            pinned,
            popup
        });

        if (response.ok) {

            alert("공지가 등록되었습니다.");
            navigate("/notices");

        } else if (response.status === 401) {

            alert("인증 세션이 만료되었습니다. 다시 로그인해주세요.");

            logout();

            navigate("/login");

        } else {

            alert("등록 실패");

        }

    };

    return (

        <>

            <Navbar />

            <div className="report-page">

                <div className="report-container">

                    <h1 className="page-title">
                        공지 작성
                    </h1>

                    <p className="report-subtitle">
                        사용자에게 전달할 공지사항을 작성합니다.
                        중요한 공지는 상단 고정 또는 메인 팝업으로 설정할 수 있습니다.
                    </p>

                    <div className="report-form-flow">

                        <div className="form-section">

                            <label className="section-label">
                                공지 제목
                            </label>

                            <input
                                className="input-field"
                                type="text"
                                placeholder="공지 제목을 입력하세요."
                                value={title}
                                onChange={(e) =>
                                    setTitle(e.target.value)
                                }
                            />

                        </div>

                        <div className="form-section">

                            <label className="section-label">
                                공지 내용
                            </label>

                            <textarea
                                className="textarea-field"
                                rows="10"
                                placeholder="공지 내용을 입력하세요."
                                value={content}
                                onChange={(e) =>
                                    setContent(e.target.value)
                                }
                            />

                        </div>
                        <div className="form-section">

                            <label className="section-label">
                                공지 옵션
                            </label>

                            <div className="notice-option-group">

                                <label className="notice-check">

                                    <input
                                        type="checkbox"
                                        checked={pinned}
                                        onChange={(e) =>
                                            setPinned(e.target.checked)
                                        }
                                    />

                                    <span>
                                        상단 고정
                                    </span>

                                </label>

                                <label className="notice-check">

                                    <input
                                        type="checkbox"
                                        checked={popup}
                                        onChange={(e) =>
                                            setPopup(e.target.checked)
                                        }
                                    />

                                    <span>
                                        메인 팝업
                                    </span>

                                </label>

                            </div>

                        </div>

                        <div className="form-actions">

                            <button
                                type="button"
                                className="btn-cancel"
                                onClick={() => navigate(-1)}
                            >
                                취소
                            </button>

                            <button
                                type="button"
                                className="btn-submit"
                                onClick={createNotice}
                            >
                                공지 등록
                            </button>

                        </div>

                    </div>

                </div>

            </div>

            <Footer />

        </>

    );

}

export default AdminNoticeCreatePage;