package com.junsu.localfix.security;

import com.junsu.localfix.ai.AiDailyLimiter;
import com.junsu.localfix.ai.DuplicateJudgement;
import com.junsu.localfix.ai.DuplicateService;
import com.junsu.localfix.ai.GeminiController;
import com.junsu.localfix.ai.GeminiService;
import com.junsu.localfix.ai.dto.AiResult;
import com.junsu.localfix.auth.AuthController;
import com.junsu.localfix.config.SecurityConfig;
import com.junsu.localfix.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.any;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Phase 3 rate limiting 완료 기준 검증: 로그인 6연속 시도 시 6번째가 429,
// AI 분석 4연속 호출 시 4번째가 429. (60초 후 회복은 실제 시간 경과가 필요해
// 자동화 테스트 대신 수동 curl로 확인 — RateLimitFilter의 refillIntervally 설정을 신뢰)
@WebMvcTest(controllers = {AuthController.class, GeminiController.class})
@Import({SecurityConfig.class, JwtFilter.class, JwtUtil.class, RateLimitFilter.class, AiDailyLimiter.class})
class RateLimitFilterWebMvcTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private RefreshTokenService refreshTokenService;

    @MockitoBean
    private GeminiService geminiService;

    @MockitoBean
    private DuplicateService duplicateService;

    private static final String LOGIN_BODY = """
            {"loginId":"no-such-user","password":"wrong"}
            """;

    @Test
    void 로그인_IP당_분당_5회_초과시_6번째_요청은_429() throws Exception {

        given(userRepository.findByLoginId("no-such-user")).willReturn(java.util.Optional.empty());

        for (int i = 1; i <= 5; i++) {

            mockMvc.perform(post("/auth/login")
                            .header("X-Forwarded-For", "203.0.113.10")
                            .contentType("application/json")
                            .content(LOGIN_BODY))
                    .andExpect(status().isUnauthorized());
        }

        MvcResult sixth = mockMvc.perform(post("/auth/login")
                        .header("X-Forwarded-For", "203.0.113.10")
                        .contentType("application/json")
                        .content(LOGIN_BODY))
                .andExpect(status().is(429))
                .andReturn();

        assertThat(sixth.getResponse().getHeader("Retry-After")).isNotNull();
    }

    // nginx가 덮어쓰지 않고 덧붙이는 설정으로 바뀌더라도, 사용자가 꾸민 앞쪽 값에 속지 않아야 한다
    @Test
    void X_Forwarded_For를_매번_다르게_꾸며도_로그인_제한을_피할_수_없다() throws Exception {

        given(userRepository.findByLoginId("no-such-user")).willReturn(java.util.Optional.empty());

        for (int i = 1; i <= 6; i++) {

            mockMvc.perform(post("/auth/login")
                            .header("X-Forwarded-For", "1.2.3." + i + ", 203.0.113.20")
                            .contentType("application/json")
                            .content(LOGIN_BODY))
                    .andExpect(status().is(i <= 5 ? 401 : 429));
        }
    }

    @Test
    @WithMockUser(username = "ratelimit-ai-user", roles = "USER")
    void AI_분석_인증사용자당_분당_3회_초과시_4번째_요청은_429() throws Exception {

        given(geminiService.analyzeImage(any(), any(), any(), any()))
                .willReturn(AiResult.builder().title("t").category("기타").build());

        given(duplicateService.judgeDuplicate(any(), any(), any(), any(), any(), any()))
                .willReturn(DuplicateJudgement.notDuplicate(false));

        for (int i = 1; i <= 3; i++) {

            mockMvc.perform(post("/ai/analyze")
                            .contentType("application/json")
                            .content("{}"))
                    .andExpect(status().isOk());
        }

        mockMvc.perform(post("/ai/analyze")
                        .contentType("application/json")
                        .content("{}"))
                .andExpect(status().is(429));
    }
}
