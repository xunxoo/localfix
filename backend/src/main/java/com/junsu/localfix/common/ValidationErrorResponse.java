package com.junsu.localfix.common;

import java.time.LocalDateTime;
import java.util.List;

public record ValidationErrorResponse(
        String code,
        String message,
        List<FieldErrorDetail> errors,
        LocalDateTime timestamp
) {

    public record FieldErrorDetail(String field, String message) {
    }

    public static ValidationErrorResponse of(List<FieldErrorDetail> errors) {
        return new ValidationErrorResponse(
                "VALIDATION_FAILED",
                "입력값이 올바르지 않습니다.",
                errors,
                LocalDateTime.now()
        );
    }
}
