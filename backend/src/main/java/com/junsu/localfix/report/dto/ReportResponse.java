package com.junsu.localfix.report.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.junsu.localfix.report.Priority;
import com.junsu.localfix.report.Report;
import com.junsu.localfix.report.ReportCategory;
import com.junsu.localfix.report.ReportStatus;
import com.junsu.localfix.report.ScoreLabel;

import java.time.LocalDateTime;

public record ReportResponse(
        Long id,
        String title,
        String content,
        ReportCategory category,
        String imageUrl,
        ScoreLabel scoreLabel,
        Priority priority,
        String department,
        String reason,
        Double latitude,
        Double longitude,
        String address,
        ReportStatus status,
        String writer,
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm")
        LocalDateTime createdAt
) {

    public static ReportResponse from(Report report) {
        return new ReportResponse(
                report.getId(),
                report.getTitle(),
                report.getContent(),
                report.getCategory(),
                report.getImageUrl(),
                report.getScoreLabel(),
                report.getPriority(),
                report.getDepartment(),
                report.getReason(),
                report.getLatitude(),
                report.getLongitude(),
                report.getAddress(),
                report.getStatus(),
                report.getWriter(),
                report.getCreatedAt()
        );
    }
}
