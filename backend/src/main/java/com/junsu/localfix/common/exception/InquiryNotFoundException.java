package com.junsu.localfix.common.exception;

import org.springframework.http.HttpStatus;

public class InquiryNotFoundException extends BusinessException {

    public InquiryNotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, "INQUIRY_NOT_FOUND", message);
    }
}
