package com.junsu.localfix.notice.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.junsu.localfix.notice.Notice;

import java.time.LocalDateTime;

public record NoticeResponse(
        Long id,
        String title,
        String content,
        String writer,
        boolean pinned,
        boolean popup,
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm")
        LocalDateTime createdAt
) {

    public static NoticeResponse from(Notice notice) {
        return new NoticeResponse(
                notice.getId(),
                notice.getTitle(),
                notice.getContent(),
                notice.getWriter(),
                notice.isPinned(),
                notice.isPopup(),
                notice.getCreatedAt()
        );
    }
}
