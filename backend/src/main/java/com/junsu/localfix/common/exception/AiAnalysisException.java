package com.junsu.localfix.common.exception;

import org.springframework.http.HttpStatus;

public class AiAnalysisException extends BusinessException {

    public AiAnalysisException() {
        super(HttpStatus.BAD_GATEWAY, "AI_ANALYSIS_FAILED", "AI 분석에 실패했어요. 잠시 후 다시 시도하거나 직접 작성해 주세요.");
    }
}
