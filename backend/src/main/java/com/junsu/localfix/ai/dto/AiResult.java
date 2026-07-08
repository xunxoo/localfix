package com.junsu.localfix.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiResult {

    // AI가 생성한 제목
    private String title;

    // AI가 분류한 카테고리
    private String category;

    // AI가 작성한 신고 내용
    private String content;

    // 담당 부서
    private String department;

    // 담당 부서를 추천한 이유
    private String departmentReason;

    // 위험도 점수 (0~100)
    private Integer score;

    // 위험도 등급
    // 안전 / 낮음 / 보통 / 높음 / 매우높음
    private String scoreLabel;

    // scoreLabel을 그렇게 판단한 근거 (AI가 제시, 화면 노출은 선택사항)
    private String scoreReason;

    // 처리 우선순위
    // 낮음 / 보통 / 높음
    private String priority;

    // AI 신뢰도 (0~100)
    private Integer confidence;

    // 주소
    private String address;

    // ===========================
    // AI 유사 신고 검색 결과
    // ===========================

    // 중복 신고 여부
    @Builder.Default
    private Boolean duplicate = false;

    // 유사도 (0~100)
    private Integer similarity;

    // 중복이라고 판단한 이유
    private String duplicateReason;

    // 기존 신고 ID
    private Long duplicateReportId;

    // 기존 신고 제목
    private String duplicateReportTitle;

    // 기존 신고 상태
    private String duplicateReportStatus;

}