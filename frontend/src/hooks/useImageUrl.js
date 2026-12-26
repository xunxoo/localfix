import { useEffect, useState } from "react";
import { getImageUrl } from "../api/images";

// 신고 이미지의 presigned(또는 로컬 대체) URL을 발급받는다.
// fileName이 바뀌면 재발급하고, 언마운트/변경 시 이전 요청 결과는 무시한다.
export function useImageUrl(fileName) {

    const [url, setUrl] = useState(null);

    useEffect(() => {

        if (!fileName) {
            setUrl(null);
            return;
        }

        let cancelled = false;

        getImageUrl(fileName)
            .then((resolvedUrl) => {
                if (!cancelled) {
                    setUrl(resolvedUrl);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setUrl(null);
                }
            });

        return () => {
            cancelled = true;
        };

    }, [fileName]);

    return url;
}
