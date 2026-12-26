import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import "./ReportCreatePage.css";
import Footer from "../../components/layout/Footer";
import { getAddress } from "../../api/address";
import {
    getReport,
    createReport as createReportRequest,
    updateReport as updateReportRequest
} from "../../api/reports";
import { useAuth } from "../../context/AuthContext";
import { useImageUpload } from "./hooks/useImageUpload";
import { useAiAnalysis } from "./hooks/useAiAnalysis";
import CategorySelector from "./components/CategorySelector";
import ImageUploader from "./components/ImageUploader";
import LocationPicker from "./components/LocationPicker";
import AiResultPanel from "./components/AiResultPanel";

function ReportCreatePage() {

    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const isEdit = id != null;

    /* -------------------------------
       기본 입력
    -------------------------------- */

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [category, setCategory] = useState("");

    /* -------------------------------
       위치
    -------------------------------- */

    const [latitude, setLatitude] = useState(null);
    const [longitude, setLongitude] = useState(null);
    const [address, setAddress] = useState("");
    const [keyword, setKeyword] = useState("");

    /* -------------------------------
       AI 추천
    -------------------------------- */

    const [department, setDepartment] = useState("");
    const [departmentReason, setDepartmentReason] = useState("");
    const [scoreLabel, setScoreLabel] = useState("");
    const [priority, setPriority] = useState("");

    const [aiAnalyzed, setAiAnalyzed] = useState(false);

    const imageUpload = useImageUpload();
    const aiAnalysis = useAiAnalysis();

    const handleFileChange = (e) => {

        imageUpload.handleFileChange(e);

        setAiAnalyzed(false);

    };

    useEffect(() => {

        if (isAuthenticated) return;

        const result = window.confirm(
            "로그인 후 이용 가능한 서비스입니다.\n로그인 페이지로 이동하시겠습니까?"
        );

        navigate(result ? "/login" : "/");

    }, [isAuthenticated, navigate]);

    const searchPlace = () => {

        if (!keyword.trim()) {

            alert("검색어를 입력하세요.");

            return;

        }

        const ps = new window.kakao.maps.services.Places();

        ps.keywordSearch(

            keyword,

            function (data, status) {

                if (status !== window.kakao.maps.services.Status.OK) {

                    alert("검색 결과가 없습니다.");

                    return;

                }

                const place = data[0];

                const lat = Number(place.y);
                const lng = Number(place.x);

                setLatitude(lat);
                setLongitude(lng);

            }

        );

    };
    /* -------------------------------
       최초 위치 가져오기
    -------------------------------- */

    useEffect(() => {

        navigator.geolocation.getCurrentPosition(

            async (position) => {

                const lat = position.coords.latitude;
                const lng = position.coords.longitude;

                setLatitude(lat);
                setLongitude(lng);

                try {

                    const response = await getAddress(lat, lng);

                    const addr = await response.text();

                    setAddress(addr);

                } catch (e) {

                    console.error(e);

                }

            },

            (err) => {

                console.log(err);

                // 위치 권한 거부/HTTPS 아닌 환경 등으로 현재 위치를 못 가져와도
                // 지도가 영영 안 뜨지 않도록 기본 좌표(서울시청)로 대체한다.
                setLatitude(37.5665);
                setLongitude(126.9780);

            }

        );

    }, []);


    /* -------------------------------
       수정 모드 데이터 불러오기
    -------------------------------- */

    useEffect(() => {

        if (!isEdit) return;

        getReport(id)

            .then(res => res.json())

            .then(report => {

                setTitle(report.title);
                setContent(report.content);

                setCategory(report.category);

                imageUpload.setUploadedImageUrl(report.imageUrl);

                setLatitude(report.latitude);
                setLongitude(report.longitude);

                setAddress(report.address);

                setDepartment(report.department);

                setDepartmentReason(report.reason);

                setScoreLabel(report.scoreLabel);

                setPriority(report.priority);

                setAiAnalyzed(true);

            });

    }, [id, isEdit]);

    /* -------------------------------
       AI 분석
    -------------------------------- */

    const handleAnalyze = async () => {

        if (!imageUpload.file) {
            alert("먼저 사진을 선택해주세요.");
            return;
        }

        try {

            const filename = await imageUpload.upload();

            const aiResult = await aiAnalysis.analyze({
                imageUrl: filename,
                latitude,
                longitude,
                address
            });

            if (!aiResult) {
                return;
            }

            // AI 추천값 자동 입력
            setTitle(aiResult.title);
            setCategory(aiResult.category);
            setAddress(aiResult.address);
            setContent(aiResult.content);

            setScoreLabel(aiResult.scoreLabel);
            setPriority(aiResult.priority);

            setDepartment(aiResult.department);
            setDepartmentReason(aiResult.departmentReason);

            setAiAnalyzed(true);

            alert("AI 분석이 완료되었습니다.");

        } catch (e) {

            console.log(e);

            alert("AI 분석에 실패했습니다.");

        }

    };

    const moveToCurrentLocation = () => {

        navigator.geolocation.getCurrentPosition(

            (position) => {

                const lat = position.coords.latitude;
                const lng = position.coords.longitude;

                setLatitude(lat);
                setLongitude(lng);

            },

            () => {

                alert("현재 위치를 가져올 수 없습니다.");

            }

        );

    };
    /* -------------------------------
       신고 등록 / 수정
    -------------------------------- */

    const createReport = async () => {

        if (!aiAnalyzed) {
            alert("먼저 AI 분석을 완료해주세요.");
            return;
        }

        if (!isEdit) {

            const proceed = await aiAnalysis.checkDuplicate({
                category,
                latitude,
                longitude
            });

            if (!proceed) {
                return;
            }

        }

        const payload = {

            title,
            content,
            category,

            imageUrl: imageUpload.uploadedImageUrl,

            latitude,
            longitude,
            address,

            department,
            reason: departmentReason,

            scoreLabel,
            priority

        };

        const res = isEdit
            ? await updateReportRequest(id, payload)
            : await createReportRequest(payload);

        if (!res.ok) {

            const err = await res.json().catch(() => null);

            alert(err?.message || "신고 접수에 실패했습니다.");

            return;

        }

        alert(
            isEdit
                ? "신고가 수정되었습니다."
                : "신고 등록 완료"
        );

        navigate("/user/profile");
    };

    if (!isAuthenticated) {
        return null;
    }

    return (

        <div className="report-page">

            <Navbar />

            <div className="report-container">

                <h1 className="page-title">
                    {isEdit ? "신고 수정" : "신고하기"}
                </h1>

                <p className="report-subtitle">
                    사진과 위치만으로 우리 동네 문제를 빠르게 신고할 수 있어요.
                </p>

                <div className="report-form-flow">

                    <ImageUploader
                        isEdit={isEdit}
                        file={imageUpload.file}
                        uploadedImageUrl={imageUpload.uploadedImageUrl}
                        isAnalyzing={aiAnalysis.isAnalyzing}
                        onFileChange={handleFileChange}
                        onAnalyze={handleAnalyze}
                    />

                    <CategorySelector
                        category={category}
                        onSelect={setCategory}
                    />

                    {/* 제목 */}

                    <div className="form-section">

                        <label className="section-label">
                            제목
                        </label>

                        <input
                            className="input-field"
                            type="text"
                            placeholder="예) 강남역 인근 보도 위 쓰레기 무단 투기"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />

                    </div>

                    <LocationPicker
                        keyword={keyword}
                        onKeywordChange={setKeyword}
                        onSearch={searchPlace}
                        address={address}
                        onAddressChange={setAddress}
                        latitude={latitude}
                        longitude={longitude}
                        setLatitude={setLatitude}
                        setLongitude={setLongitude}
                        setAddress={setAddress}
                        onMoveToCurrentLocation={moveToCurrentLocation}
                    />

                    {/* 상세 설명 */}

                    <div className="form-section">

                        <label className="section-label">
                            상세 설명
                        </label>

                        <textarea
                            rows="7"
                            className="textarea-field"
                            placeholder="문제 상황을 자세히 입력해주세요."
                            value={content}
                            onChange={(e) =>
                                setContent(e.target.value)
                            }
                        />

                    </div>

                    <AiResultPanel
                        department={department}
                        departmentReason={departmentReason}
                        scoreLabel={scoreLabel}
                        priority={priority}
                        onScoreLabelChange={setScoreLabel}
                        onPriorityChange={setPriority}
                        onDepartmentChange={setDepartment}
                    />

                </div>

                {/* 하단 버튼 */}

                {
                    !aiAnalyzed && (

                        <p className="hint-text">
                            사진을 올리고 AI 분석을 먼저 완료해주세요.
                        </p>

                    )
                }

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
                        className="btn-submit primary-btn"
                        onClick={createReport}
                        disabled={aiAnalysis.isAnalyzing || !aiAnalyzed}
                    >
                        {
                            isEdit
                                ? "수정 완료"
                                : "신고 접수하기"
                        }
                    </button>

                </div>

            </div>

            <Footer />

        </div>

    );

}

export default ReportCreatePage;
