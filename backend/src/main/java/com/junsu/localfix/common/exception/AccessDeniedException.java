package com.junsu.localfix.common.exception;

import org.springframework.http.HttpStatus;

public class AccessDeniedException extends BusinessException {

    public AccessDeniedException(String message) {
        super(HttpStatus.FORBIDDEN, "ACCESS_DENIED", message);
    }
}
