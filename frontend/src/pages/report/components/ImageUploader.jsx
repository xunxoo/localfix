import { Camera, Upload } from "lucide-react";
import ReportImage from "../../../components/common/ReportImage";

export default function ImageUploader({
    isEdit,
    file,
    uploadedImageUrl,
    isAnalyzing,
    onFileChange,
    onAnalyze
}) {

    if (isEdit) {

        if (!uploadedImageUrl) {
            return null;
        }

        return (

            <div className="form-section">

                <label className="section-label">
                    등록된 이미지
                </label>

                <div className="image-preview-box">

                    <ReportImage
                        fileName={uploadedImageUrl}
                        alt="신고 이미지"
                    />

                </div>

            </div>

        );

    }

    return (

        <div className="form-section">

            <label className="section-label">
                사진 첨부
                <span className="sub-text">
                    (최대 1장)
                </span>
            </label>

            <div className="photo-upload-zone">

                <label className="upload-box-trigger">

                    <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={onFileChange}
                        hidden
                    />

                    <Upload size={22} className="upload-icon" />

                    <div className="upload-text">
                        {
                            file
                                ? file.name
                                : "사진 추가"
                        }
                    </div>

                </label>

                <button
                    type="button"
                    className="ai-btn primary-btn"
                    onClick={onAnalyze}
                    disabled={isAnalyzing}
                >
                    {
                        isAnalyzing
                            ? "AI 분석 중..."
                            : "AI 분석하기"
                    }
                </button>

            </div>

            <p className="hint-text">
                <Camera size={16} />
                <span>현장 사진을 첨부하면 처리 속도가 빨라집니다.</span>
            </p>

        </div>

    );
}
