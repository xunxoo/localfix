package com.junsu.localfix.ai;

import com.junsu.localfix.report.Report;
import lombok.Getter;

// DuplicateService.judgeDuplicate()의 내부 판정 결과.
// 외부에 노출되는 API 응답 DTO가 아니라, 호출부(GeminiController / checkDuplicateReport)가
// 각자 필요한 응답 형태(AiResult / DuplicateCheckResponse)로 변환해서 쓰는 전달용 객체.
@Getter
public class DuplicateJudgement {

    private final boolean duplicate;
    private final Report matchedReport;
    private final boolean aiCheckSkipped;

    private DuplicateJudgement(boolean duplicate, Report matchedReport, boolean aiCheckSkipped) {
        this.duplicate = duplicate;
        this.matchedReport = matchedReport;
        this.aiCheckSkipped = aiCheckSkipped;
    }

    public static DuplicateJudgement duplicate(Report matchedReport, boolean aiCheckSkipped) {
        return new DuplicateJudgement(true, matchedReport, aiCheckSkipped);
    }

    public static DuplicateJudgement notDuplicate(boolean aiCheckSkipped) {
        return new DuplicateJudgement(false, null, aiCheckSkipped);
    }
}
