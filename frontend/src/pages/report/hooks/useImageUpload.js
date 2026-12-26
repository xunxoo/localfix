import { useState } from "react";
import { uploadImage } from "../../../api/upload";

// 신고 이미지 파일 선택 및 서버 업로드
export function useImageUpload(initialImageUrl = "") {

    const [file, setFile] = useState(null);
    const [uploadedImageUrl, setUploadedImageUrl] = useState(initialImageUrl);

    const handleFileChange = (e) => {

        const selectedFile = e.target.files[0];

        if (!selectedFile) return;

        setFile(selectedFile);
        setUploadedImageUrl("");

    };

    const upload = async () => {

        const response = await uploadImage(file);

        if (!response.ok) {
            throw new Error("이미지 업로드에 실패했습니다.");
        }

        const filename = await response.text();

        setUploadedImageUrl(filename);

        return filename;

    };

    return {
        file,
        uploadedImageUrl,
        setUploadedImageUrl,
        handleFileChange,
        upload
    };
}
