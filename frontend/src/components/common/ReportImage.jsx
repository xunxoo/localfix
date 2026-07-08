import { useImageUrl } from "../../hooks/useImageUrl";

// 신고 이미지를 presigned(또는 로컬 대체) URL로 표시한다.
// URL 발급 전에는 깨진 이미지 아이콘이 잠깐 보이는 걸 막기 위해 빈 박스를 렌더링한다.
export default function ReportImage({ fileName, className, alt }) {

    const url = useImageUrl(fileName);

    if (!url) {
        return <div className={className} />;
    }

    return <img className={className} src={url} alt={alt} />;
}
