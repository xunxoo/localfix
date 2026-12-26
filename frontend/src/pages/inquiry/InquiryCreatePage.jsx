import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

import "./InquiryCreatePage.css";
import {
    getInquiry,
    createInquiry as createInquiryRequest,
    updateInquiry as updateInquiryRequest
} from "../../api/inquiries";
import { readErrorMessage } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { toast } from "../../utils/toast";

function InquiryCreatePage() {

    const navigate = useNavigate();
    const { id } = useParams();
    const { isAuthenticated } = useAuth();

    const isEdit = !!id;

    useEffect(() => {

        if (isAuthenticated) return;

        const result = window.confirm(
            "로그인 후 이용 가능한 서비스입니다.\n로그인 페이지로 이동하시겠습니까?"
        );

        navigate(result ? "/login" : "/");

    }, [isAuthenticated, navigate]);

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [category, setCategory] = useState("");

    useEffect(() => {

        if (!isEdit) return;

        getInquiry(id)
            .then(res => res.json())
            .then(data => {

                setTitle(data.title);
                setContent(data.content);
                setCategory(data.category);

            });

    }, [id]);

    const createInquiry = async () => {

        if (!title || !content || !category) {

            toast("모든 항목을 입력해주세요.");
            return;

        }

        const payload = { title, content, category };

        const response = await (
            isEdit
                ? updateInquiryRequest(id, payload)
                : createInquiryRequest(payload)
        ).catch(() => null);

        if (!response?.ok) {

            toast(await readErrorMessage(
                response,
                "문의를 저장하지 못했습니다. 잠시 후 다시 시도해주세요."
            ));
            return;

        }

        toast(
            isEdit
                ? "문의가 수정되었습니다."
                : "문의가 등록되었습니다."
        );

        navigate("/user/profile");

    };

    if (!isAuthenticated) {
        return null;
    }

    return (

        <>

            <Navbar />

            <div className="report-page">

                <div className="report-container">

                    <h1 className="page-title">
                        {isEdit ? "문의 수정" : "문의하기"}
                    </h1>

                    <p className="report-subtitle">
                        서비스 이용 중 불편한 점이나 궁금한 내용을
                        남겨주시면 빠르게 답변드리겠습니다.
                    </p>

                    <div className="report-form-flow">

                        <div className="form-section">

                            <label className="section-label">
                                문의 종류
                            </label>

                            <select
                                className="input-field"
                                value={category}
                                onChange={(e) =>
                                    setCategory(e.target.value)
                                }
                            >

                                <option value="">
                                    문의 종류를 선택하세요.
                                </option>

                                <option value="서비스 문의">
                                    서비스 문의
                                </option>

                                <option value="신고 문의">
                                    신고 문의
                                </option>

                                <option value="계정 문의">
                                    계정 문의
                                </option>

                                <option value="버그 신고">
                                    버그 신고
                                </option>

                                <option value="기타">
                                    기타
                                </option>

                            </select>

                        </div>

                        <div className="form-section">

                            <label className="section-label">
                                제목
                            </label>

                            <input
                                className="input-field"
                                type="text"
                                placeholder="문의 제목을 입력하세요."
                                value={title}
                                onChange={(e) =>
                                    setTitle(e.target.value)
                                }
                            />

                        </div>
                        <div className="form-section">

                            <label className="section-label">
                                문의 내용
                            </label>

                            <textarea
                                className="textarea-field"
                                rows="10"
                                placeholder="문의 내용을 자세히 입력해주세요."
                                value={content}
                                onChange={(e) =>
                                    setContent(e.target.value)
                                }
                            />

                        </div>

                        <div className="form-actions">

                            <button
                                type="button"
                                className="btn-cancel"
                                onClick={() => navigate("/user/profile")}
                            >
                                취소
                            </button>

                            <button
                                type="button"
                                className="btn-submit"
                                onClick={createInquiry}
                            >
                                {
                                    isEdit
                                        ? "문의 수정"
                                        : "문의 등록"
                                }
                            </button>

                        </div>

                    </div>
                </div>
            </div>

            <Footer />

        </>

    );

}

export default InquiryCreatePage;