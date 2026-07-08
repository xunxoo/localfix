package com.junsu.localfix.common.exception;

import org.springframework.http.HttpStatus;

public class InvalidFileAccessException extends BusinessException {

    public InvalidFileAccessException(String message) {
        super(HttpStatus.BAD_REQUEST, "INVALID_FILE_ACCESS", message);
    }
}
