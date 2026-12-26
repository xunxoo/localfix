package com.junsu.localfix.common.exception;

import org.springframework.http.HttpStatus;

public class AiDailyLimitException extends BusinessException {

    public AiDailyLimitException(String message) {
        super(HttpStatus.TOO_MANY_REQUESTS, "AI_DAILY_LIMIT", message);
    }
}
