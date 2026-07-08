import { apiClient } from "./client";

// presigned URL(운영: S3 / 로컬: 서명된 단명 토큰 프록시)을 발급받는다
export async function getImageUrl(fileName) {

    const response = await apiClient.get(`/images/${fileName}/url`);

    if (!response.ok) {
        throw new Error("이미지 URL을 가져오지 못했습니다.");
    }

    const data = await response.json();

    return data.url;
}
