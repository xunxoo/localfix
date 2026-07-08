package com.junsu.localfix.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class LoginResponse {

    private Long id;
    private String loginId;
    private String name;
    private String email;
    private String role;
    private String token;

}