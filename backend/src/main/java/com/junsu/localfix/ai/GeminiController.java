package com.junsu.localfix.ai;

import com.junsu.localfix.ai.dto.AiAnalyzeRequest;
import com.junsu.localfix.ai.dto.AiResult;
import com.junsu.localfix.report.Report;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ai")
public class GeminiController {

    private final GeminiService geminiService;
    private final DuplicateService duplicateService;

    public GeminiController(
            GeminiService geminiService,
            DuplicateService duplicateService
    ) {
        this.geminiService = geminiService;
        this.duplicateService = duplicateService;
    }

    @PostMapping("/analyze")
    public AiResult analyze(
            @RequestBody AiAnalyzeRequest request
    ) {

        // 1. AI 이미지 분석
        AiResult result = geminiService.analyzeImage(
                request.getImageUrl(),
                request.getLatitude(),
                request.getLongitude(),
                request.getAddress()
        );

        // 2. 같은 카테고리 + 100m 이내 후보 조회 -> Gemini AI 비교로 중복 확정
        // (checkDuplicateReport()와 동일한 DuplicateService.judgeDuplicate()를 재사용)
        DuplicateJudgement judgement = duplicateService.judgeDuplicate(
                request.getImageUrl(),
                result.getCategory(),
                result.getTitle(),
                result.getContent(),
                request.getLatitude(),
                request.getLongitude()
        );

        // 3. 중복 신고가 있으면 AI 결과에 추가
        if (judgement.isDuplicate()) {

            Report duplicateReport = judgement.getMatchedReport();

            result.setDuplicate(true);

            result.setDuplicateReportId(
                    duplicateReport.getId()
            );

            result.setDuplicateReportTitle(
                    duplicateReport.getTitle()
            );

            result.setDuplicateReportStatus(
                    duplicateReport.getStatus().name()
            );

        } else {

            result.setDuplicate(false);

        }

        return result;

    }

}
