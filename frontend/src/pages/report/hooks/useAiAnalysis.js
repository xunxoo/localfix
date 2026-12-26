import { useState } from "react";
import { analyzeImage as analyzeImageRequest } from "../../../api/ai";
import { checkDuplicateReport } from "../../../api/reports";
import { readErrorMessage } from "../../../api/client";
import { toast } from "../../../utils/toast";

const duplicateConfirmMessage = (title, status) =>
    `100m 이내에 같은 유형의 신고가 이미 존재합니다.\n\n` +
    `기존 제목: ${title}\n` +
    `기존 상태: ${status}\n\n` +
    `그래도 신고를 진행하시겠습니까?`;

// AI 이미지 분석 + 반경 100m 중복 신고 검사
export function useAiAnalysis() {

    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [duplicateChecked, setDuplicateChecked] = useState(false);

    // 이미지 업로드 직후 AI 분석 (분석 결과에 중복 여부 포함)
    const analyze = async ({ imageUrl, latitude, longitude, address }) => {

        setIsAnalyzing(true);
        setDuplicateChecked(false);

        try {

            const response = await analyzeImageRequest({
                imageUrl,
                latitude,
                longitude,
                address
            }).catch(() => null);

            if (!response?.ok) {
                throw new Error(await readErrorMessage(response, "AI 분석에 실패했습니다."));
            }

            const aiResult = await response.json();

            setDuplicateChecked(true);

            if (aiResult.duplicate) {

                const proceed = window.confirm(
                    duplicateConfirmMessage(
                        aiResult.duplicateReportTitle,
                        aiResult.duplicateReportStatus
                    )
                );

                if (!proceed) {
                    return null;
                }

            }

            return aiResult;

        } finally {

            setIsAnalyzing(false);

        }

    };

    // AI 분석을 거치지 않고 바로 등록하는 경우를 대비한 별도 중복 검사
    const checkDuplicate = async (report) => {

        if (duplicateChecked) {
            return true;
        }

        const response = await checkDuplicateReport(report).catch(() => null);

        // 중복 검사는 참고용이라, 하지 못해도 신고는 막지 않는다
        if (!response?.ok) {
            toast("중복 신고 검사를 하지 못해 건너뛰었습니다.");
            return true;
        }

        const duplicateResult = await response.json();

        if (duplicateResult && duplicateResult.duplicate) {

            return window.confirm(
                duplicateConfirmMessage(
                    duplicateResult.duplicateReportTitle,
                    duplicateResult.duplicateReportStatus
                )
            );

        }

        return true;

    };

    return { isAnalyzing, duplicateChecked, analyze, checkDuplicate };
}
