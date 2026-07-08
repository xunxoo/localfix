package com.junsu.localfix.common.exception;

import org.springframework.http.HttpStatus;

public class ImageFileNotFoundException extends BusinessException {

    public ImageFileNotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, "IMAGE_FILE_NOT_FOUND", message);
    }
}
