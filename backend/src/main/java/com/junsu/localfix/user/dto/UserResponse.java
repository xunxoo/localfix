package com.junsu.localfix.user.dto;

import com.junsu.localfix.user.User;
import com.junsu.localfix.user.UserRole;

public record UserResponse(
        Long id,
        String loginId,
        String name,
        String email,
        UserRole role
) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getLoginId(),
                user.getName(),
                user.getEmail(),
                user.getRole()
        );
    }
}
