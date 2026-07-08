package com.junsu.localfix.ai.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AiDuplicateResult {
    private boolean duplicate;
    private Long duplicateReportId; // 중복일 경우 일치하는 기존 신고 ID, 아니면 null
    private String reason;          // AI가 판단한 구체적인 이유

    // AI 호출이 실패해서 검사를 건너뛰고 기본값(중복 아님)으로 처리된 경우 true
    private boolean aiCheckSkipped;
}