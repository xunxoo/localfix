package com.junsu.localfix.report.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class DuplicateCheckResponse {

    private boolean duplicate;

    private String duplicateReportTitle;

    private String duplicateReportStatus;

    // AI 중복 검사가 실패해서 건너뛰고 기본값으로 처리된 경우 true
    private boolean aiCheckSkipped;
}
