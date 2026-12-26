package com.junsu.localfix.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;

class JwtUtilTest {

    private static final String SECRET =
            "test-secret-key-must-be-long-enough-for-hmac-sha256-signing";

    private JwtUtil jwtUtil;

    @BeforeEach
    void setUp() {

        jwtUtil = new JwtUtil();
        ReflectionTestUtils.setField(jwtUtil, "secret", SECRET);
        ReflectionTestUtils.setField(jwtUtil, "expiration", 3_600_000L);
        jwtUtil.init();
    }

    @Test
    void 토큰을_생성하면_로그인아이디와_권한을_그대로_추출할_수_있다() {

        String token = jwtUtil.generateToken("user1", "USER");

        assertThat(jwtUtil.getLoginId(token)).isEqualTo("user1");
        assertThat(jwtUtil.getRole(token)).isEqualTo("USER");
        assertThat(jwtUtil.validateToken(token)).isTrue();
    }

    @Test
    void 만료된_토큰은_검증에_실패한다() {

        ReflectionTestUtils.setField(jwtUtil, "expiration", -1_000L);

        String expiredToken = jwtUtil.generateToken("user1", "USER");

        assertThat(jwtUtil.validateToken(expiredToken)).isFalse();
    }

    @Test
    void 위조된_토큰은_검증에_실패한다() {

        String token = jwtUtil.generateToken("user1", "USER");
        // 서명의 첫 글자를 바꾼다. 마지막 글자는 바꿔도 같은 서명으로 읽힐 때가 있다
        int signature = token.lastIndexOf('.') + 1;
        String tampered = token.substring(0, signature)
                + (token.charAt(signature) == 'a' ? "b" : "a")
                + token.substring(signature + 1);

        assertThat(jwtUtil.validateToken(tampered)).isFalse();
    }

    @Test
    void 형식이_잘못된_토큰은_검증에_실패한다() {

        assertThat(jwtUtil.validateToken("not-a-jwt-token")).isFalse();
    }
}
