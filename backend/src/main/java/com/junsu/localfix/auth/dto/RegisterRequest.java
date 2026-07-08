package com.junsu.localfix.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterRequest {

    @NotBlank(message = "아이디를 입력해주세요.")
    @Pattern(
            regexp = "^[a-z0-9]{4,20}$",
            message = "아이디는 영어 소문자와 숫자만 가능합니다."
    )
    private String loginId;

    @NotBlank(message = "비밀번호를 입력해주세요.")
    @Pattern(
            regexp = "^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d).{8,20}$",
            message = "비밀번호는 대문자, 소문자, 숫자를 포함해야 합니다."
    )
    private String password;

    @NotBlank(message = "이름을 입력해주세요.")
    @Pattern(
            regexp = "^[가-힣]{2,10}$",
            message = "이름은 한글만 입력 가능합니다."
    )
    private String name;

    @NotBlank(message = "이메일을 입력해주세요.")
    @Email(
            message = "올바른 이메일 형식이 아닙니다."
    )
    private String email;

    private String adminCode;
}