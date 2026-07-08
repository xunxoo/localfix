package com.junsu.localfix.user;

import com.junsu.localfix.common.exception.InvalidCredentialsException;
import com.junsu.localfix.common.exception.UserNotFoundException;
import com.junsu.localfix.user.dto.UserResponse;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public UserResponse getMyInfo(
            Authentication authentication
    ) {

        if (authentication == null) {
            throw new InvalidCredentialsException("로그인이 필요합니다.");
        }

        String loginId = authentication.getName();

        User user = userRepository.findByLoginId(loginId)
                .orElseThrow(() ->
                        new UserNotFoundException("사용자를 찾을 수 없습니다.")
                );

        return UserResponse.from(user);

    }

}