package com.junsu.localfix.report.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReportCreateRequest {

    @NotBlank(message = "제목을 입력해주세요.")
    private String title;

    @NotBlank(message = "내용을 입력해주세요.")
    @Size(max = 3000, message = "내용은 3000자를 초과할 수 없습니다.")
    private String content;

    @NotBlank(message = "카테고리를 선택해주세요.")
    private String category;

    @NotBlank(message = "이미지를 업로드해주세요.")
    private String imageUrl;

    @NotNull(message = "위도를 입력해주세요.")
    @DecimalMin(value = "-90.0", message = "위도 값이 올바르지 않습니다.")
    @DecimalMax(value = "90.0", message = "위도 값이 올바르지 않습니다.")
    private Double latitude;

    @NotNull(message = "경도를 입력해주세요.")
    @DecimalMin(value = "-180.0", message = "경도 값이 올바르지 않습니다.")
    @DecimalMax(value = "180.0", message = "경도 값이 올바르지 않습니다.")
    private Double longitude;

    @NotBlank(message = "주소를 입력해주세요.")
    private String address;

    private String writer;

    @NotBlank(message = "담당 부서를 입력해주세요.")
    private String department;

    @NotBlank(message = "판단 이유를 입력해주세요.")
    @Size(max = 1000, message = "판단 이유는 1000자를 초과할 수 없습니다.")
    private String reason;

    private Integer score;

    @NotBlank(message = "위험도 등급을 선택해주세요.")
    private String scoreLabel;

    @NotBlank(message = "우선순위를 선택해주세요.")
    private String priority;

    private Integer confidence;
}
