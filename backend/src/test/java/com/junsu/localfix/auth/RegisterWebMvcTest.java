package com.junsu.localfix.auth;

import com.junsu.localfix.config.SecurityConfig;
import com.junsu.localfix.security.JwtFilter;
import com.junsu.localfix.security.JwtUtil;
import com.junsu.localfix.security.RateLimitFilter;
import com.junsu.localfix.security.RefreshTokenService;
import com.junsu.localfix.user.User;
import com.junsu.localfix.user.UserRepository;
import com.junsu.localfix.user.UserRole;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@Import({SecurityConfig.class, JwtFilter.class, JwtUtil.class, RateLimitFilter.class})
class RegisterWebMvcTest {

    private static final User EXISTING =
            new User("other", "pw", "기존회원", "used@example.com", UserRole.USER);

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private RefreshTokenService refreshTokenService;

    private ResultActions register() throws Exception {
        return mockMvc.perform(post("/auth/register")
                .contentType("application/json")
                .content("""
                        {"loginId":"newuser","password":"Password123","name":"새회원","email":"used@example.com"}
                        """));
    }

    @Test
    void 이미_쓰는_이메일로_가입하면_409() throws Exception {

        given(userRepository.findByEmail("used@example.com")).willReturn(Optional.of(EXISTING));

        register()
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("이미 사용 중인 이메일입니다."));
    }

    @Test
    void 확인과_저장_사이에_같은_이메일로_먼저_가입한_사람이_있어도_409() throws Exception {

        given(userRepository.findByEmail("used@example.com"))
                .willReturn(Optional.empty(), Optional.of(EXISTING));
        given(userRepository.save(any())).willThrow(new DataIntegrityViolationException("duplicate"));

        register()
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("이미 사용 중인 이메일입니다."));
    }
}
