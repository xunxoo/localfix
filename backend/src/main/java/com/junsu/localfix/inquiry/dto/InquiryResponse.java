package com.junsu.localfix.inquiry.dto;

import com.junsu.localfix.inquiry.Inquiry;

import java.time.LocalDateTime;

public record InquiryResponse(
        Long id,
        String title,
        String content,
        String category,
        String writer,
        String status,
        String answer,
        LocalDateTime createdAt,
        LocalDateTime answeredAt
) {

    public static InquiryResponse from(Inquiry inquiry) {
        return new InquiryResponse(
                inquiry.getId(),
                inquiry.getTitle(),
                inquiry.getContent(),
                inquiry.getCategory(),
                inquiry.getWriter(),
                inquiry.getStatus(),
                inquiry.getAnswer(),
                inquiry.getCreatedAt(),
                inquiry.getAnsweredAt()
        );
    }
}
