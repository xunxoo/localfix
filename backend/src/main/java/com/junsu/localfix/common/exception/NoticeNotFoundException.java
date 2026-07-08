package com.junsu.localfix.common.exception;

import org.springframework.http.HttpStatus;

public class NoticeNotFoundException extends BusinessException {

    public NoticeNotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, "NOTICE_NOT_FOUND", message);
    }
}
