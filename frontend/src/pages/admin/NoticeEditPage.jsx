import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

import "./AdminNoticeCreatePage.css";
import { getNotice, updateNotice as updateNoticeRequest } from "../../api/notices";
import { useAuth } from "../../context/AuthContext";
import { toast } from "../../utils/toast";

function NoticeEditPage() {

    const { id } = useParams();

    const navigate = useNavigate();

    const { role } = useAuth();

    const [title, setTitle] = useState("");

    const [content, setContent] = useState("");

    const [pinned, setPinned] = useState(false);

    const [popup, setPopup] = useState(false);

    useEffect(() => {

        if (role !== "ADMIN") {

            toast("관리자만 접근 가능합니다.");

            navigate("/");

            return;

        }

        getNotice(id)

            .then(res => res.json())

            .then(data => {

                setTitle(data.title);

                setContent(data.content);

                setPinned(data.pinned);

                setPopup(data.popup);

            });

    }, [id, navigate, role]);

    const updateNotice = async () => {

        const response = await updateNoticeRequest(id, {

            title,

            content,

            pinned,

            popup

        });

        if (response.ok) {

            toast("수정되었습니다.");

            navigate(`/notices/${id}`);

        } else {

            toast("수정 실패");

        }

    };

    return (

        <>

            <Navbar />

            <div className="report-page">

                <div className="report-container">

                    <h1 className="page-title">
                        공지 수정
                    </h1>

                    <p className="report-subtitle">
                        공지 제목, 내용, 옵션을 수정합니다.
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
                                onChange={e => setTitle(e.target.value)}
                            />

                        </div>

                        <div className="form-section">

                            <label className="section-label">
                                공지 내용
                            </label>

                            <textarea
                                className="textarea-field"
                                rows={12}
                                placeholder="공지 내용을 입력하세요."
                                value={content}
                                onChange={e => setContent(e.target.value)}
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
                                        onChange={e =>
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
                                        onChange={e =>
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
                                onClick={updateNotice}
                            >
                                수정 완료
                            </button>

                        </div>

                    </div>

                </div>

            </div>

            <Footer />

        </>

    );

}

export default NoticeEditPage;
