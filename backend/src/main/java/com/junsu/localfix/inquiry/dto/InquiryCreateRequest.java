package com.junsu.localfix.inquiry.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class InquiryCreateRequest {

    // 문의 제목
    @NotBlank(message = "제목을 입력해주세요.")
    private String title;

    // 문의 내용
    @NotBlank(message = "내용을 입력해주세요.")
    private String content;

    // 문의 카테고리
    @NotBlank(message = "문의 종류를 선택해주세요.")
    private String category;

    // 작성자(loginId)
    private String writer;

}
