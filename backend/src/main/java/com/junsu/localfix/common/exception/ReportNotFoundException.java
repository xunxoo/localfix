package com.junsu.localfix.common.exception;

import org.springframework.http.HttpStatus;

public class ReportNotFoundException extends BusinessException {

    public ReportNotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, "REPORT_NOT_FOUND", message);
    }
}
