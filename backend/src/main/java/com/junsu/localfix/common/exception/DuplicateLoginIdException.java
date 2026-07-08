package com.junsu.localfix.common.exception;

import org.springframework.http.HttpStatus;

public class DuplicateLoginIdException extends BusinessException {

    public DuplicateLoginIdException(String message) {
        super(HttpStatus.CONFLICT, "DUPLICATE_LOGIN_ID", message);
    }
}
