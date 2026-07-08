package com.junsu.localfix.common.exception;

import org.springframework.http.HttpStatus;

public class AiAnalysisException extends BusinessException {

    public AiAnalysisException(String message) {
        super(HttpStatus.BAD_GATEWAY, "AI_ANALYSIS_FAILED", message);
    }
}
