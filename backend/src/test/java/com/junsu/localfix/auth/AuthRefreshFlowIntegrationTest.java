package com.junsu.localfix.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Phase 2 JWT 하이브리드 구조(access 헤더 + refresh httpOnly 쿠키)의 실제 rotation 흐름을
// 실행되는 스프링 컨텍스트(H2, 실제 SecurityConfig/필터 체인)를 통해 검증한다.
@SpringBootTest
@AutoConfigureMockMvc
class AuthRefreshFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private void register(String loginId) throws Exception {

        mockMvc.perform(post("/auth/register")
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(Map.of(
                                "loginId", loginId,
                                "password", "Password123!",
                                "name", "테스터",
                                "email", loginId + "@example.com"
                        ))))
                .andExpect(status().isOk());
    }

    private MvcResult login(String loginId) throws Exception {

        return mockMvc.perform(post("/auth/login")
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(Map.of(
                                "loginId", loginId,
                                "password", "Password123!"
                        ))))
                .andExpect(status().isOk())
                .andExpect(cookie().exists("refreshToken"))
                .andReturn();
    }

    @Test
    void 로그인하면_httpOnly_refresh_쿠키가_발급된다() throws Exception {

        register("refreshtest1");

        MvcResult result = login("refreshtest1");

        Cookie refreshCookie = result.getResponse().getCookie("refreshToken");

        assertThat(refreshCookie).isNotNull();
        assertThat(refreshCookie.isHttpOnly()).isTrue();
        // "/"로 둬야 배포 환경의 Nginx "/api" 프록시 프리픽스 하에서도 쿠키가 전송된다
        assertThat(refreshCookie.getPath()).isEqualTo("/");
    }

    @Test
    void refresh하면_새_access_token과_회전된_쿠키를_받는다() throws Exception {

        register("refreshtest2");
        Cookie originalCookie = login("refreshtest2").getResponse().getCookie("refreshToken");

        MvcResult refreshResult = mockMvc.perform(post("/auth/refresh")
                        .cookie(originalCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(cookie().exists("refreshToken"))
                .andReturn();

        Cookie rotatedCookie = refreshResult.getResponse().getCookie("refreshToken");

        assertThat(rotatedCookie.getValue()).isNotEqualTo(originalCookie.getValue());
    }

    @Test
    void rotation된_구_refresh_token을_재사용하면_401() throws Exception {

        register("refreshtest3");
        Cookie originalCookie = login("refreshtest3").getResponse().getCookie("refreshToken");

        // 최초 rotation (구 토큰 폐기 + 신규 토큰 발급)
        mockMvc.perform(post("/auth/refresh").cookie(originalCookie))
                .andExpect(status().isOk());

        // 이미 폐기된 구 토큰 재사용 시도
        mockMvc.perform(post("/auth/refresh").cookie(originalCookie))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void 쿠키_없이_refresh_요청하면_401() throws Exception {

        mockMvc.perform(post("/auth/refresh"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void 로그아웃_후_같은_쿠키로_refresh하면_401() throws Exception {

        register("refreshtest4");
        Cookie cookie = login("refreshtest4").getResponse().getCookie("refreshToken");

        mockMvc.perform(post("/auth/logout").cookie(cookie))
                .andExpect(status().isNoContent());

        mockMvc.perform(post("/auth/refresh").cookie(cookie))
                .andExpect(status().isUnauthorized());
    }
}
