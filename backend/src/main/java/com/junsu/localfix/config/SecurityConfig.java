package com.junsu.localfix.config;

import com.junsu.localfix.security.JwtFilter;
import com.junsu.localfix.security.RateLimitFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Configuration
public class SecurityConfig {

    private final JwtFilter jwtFilter;
    private final RateLimitFilter rateLimitFilter;

    @Value("${app.cors.allowed-origins}")
    private String[] allowedOrigins;

    public SecurityConfig(JwtFilter jwtFilter, RateLimitFilter rateLimitFilter) {
        this.jwtFilter = jwtFilter;
        this.rateLimitFilter = rateLimitFilter;
    }

    @Bean
    public SecurityFilterChain filterChain(
            HttpSecurity http,
            CorsConfigurationSource corsConfigurationSource
    ) throws Exception {

        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource))

                .csrf(csrf -> csrf.disable())

                .headers(headers -> headers
                        .contentTypeOptions(Customizer.withDefaults())
                        .frameOptions(frame -> frame.deny())
                        .httpStrictTransportSecurity(hsts -> hsts
                                .includeSubDomains(true)
                                .maxAgeInSeconds(31536000)
                        )
                )

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                // 익명 인증을 비활성화해야 인증 자체가 없는 요청에서 authenticated()가
                // AccessDeniedException(403)이 아닌 AuthenticationException(401)으로 떨어짐
                .anonymous(AbstractHttpConfigurer::disable)

                .exceptionHandling(exception -> exception
                        // 토큰이 없거나 무효한 경우 — 인증 자체가 안 된 상태
                        .authenticationEntryPoint((request, response, authException) ->
                                writeErrorResponse(
                                        response,
                                        401,
                                        "UNAUTHORIZED",
                                        "인증이 필요합니다."
                                )
                        )
                        // 토큰은 유효하지만 권한(역할)이 부족한 경우
                        .accessDeniedHandler((request, response, accessDeniedException) ->
                                writeErrorResponse(
                                        response,
                                        403,
                                        "FORBIDDEN",
                                        "접근 권한이 없습니다."
                                )
                        )
                )

                .authorizeHttpRequests(auth -> auth

                        // =========================
                        // 로그인 없이 접근 가능
                        // (신고/공지 조회는 프론트에서 로그인 필수로 막아둔 화면이라
                        //  백엔드도 함께 인증 필요로 전환 —  /images/*/raw는 S3 presigned URL의
                        //  로컬 개발 대응물로, <img> 태그가 Authorization 헤더를 못 보내는 문제를
                        //  자체 서명된 단명 토큰으로 우회한다. 이미지 전체를 공개하는 게 아니라
                        //  발급 시점 자체는 /images/{fileName}/url이 인증을 요구한다)
                        // =========================
                        .requestMatchers(
                                HttpMethod.GET,
                                "/images/*/raw",

                                "/address/**",

                                "/v3/api-docs/**",
                                "/swagger-ui/**",
                                "/swagger-ui.html"
                        ).permitAll()

                        .requestMatchers(
                                "/auth/**"
                        ).permitAll()

                        // =========================
                        // 관리자 전용
                        // =========================
                        .requestMatchers("/admin/**")
                        .hasRole("ADMIN")

                        // 신고 상태 변경은 관리자만 가능
                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/reports/*/status"
                        )
                        .hasRole("ADMIN")

                        // 공지 작성/수정/삭제는 관리자만 가능
                        .requestMatchers(
                                HttpMethod.POST,
                                "/notices"
                        )
                        .hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/notices/*"
                        )
                        .hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/notices/*"
                        )
                        .hasRole("ADMIN")

                        // 문의 답변 등록은 관리자만 가능
                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/inquiries/*/answer"
                        )
                        .hasRole("ADMIN")

                        // 문의 관리(전체 목록)는 관리자만 가능
                        // "/inquiries" 정확히 일치 — "/inquiries/my", "/inquiries/{id}"에는 영향 없음
                        .requestMatchers(
                                HttpMethod.GET,
                                "/inquiries"
                        )
                        .hasRole("ADMIN")

                        // 문의하기(등록/수정/삭제/내 문의)는 회원만 가능
                        .requestMatchers(
                                HttpMethod.GET,
                                "/inquiries/my"
                        )
                        .hasRole("USER")

                        .requestMatchers(
                                HttpMethod.POST,
                                "/inquiries"
                        )
                        .hasRole("USER")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/inquiries/*"
                        )
                        .hasRole("USER")

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/inquiries/*"
                        )
                        .hasRole("USER")

                        // =========================
                        // 나머지는 로그인만 하면 역할 무관 접근 가능
                        // (/ai/**, /upload, /reports, /notices 등)
                        // =========================
                        .anyRequest()
                        .authenticated()
                )

                .formLogin(form -> form.disable())

                .httpBasic(httpBasic -> httpBasic.disable())

                .addFilterBefore(
                        jwtFilter,
                        UsernamePasswordAuthenticationFilter.class
                )

                // rate limit 판정에 인증 사용자 정보가 필요하므로 JwtFilter 다음에 배치
                .addFilterAfter(
                        rateLimitFilter,
                        JwtFilter.class
                );

        return http.build();
    }

    // 컨트롤러별 @CrossOrigin, 별도 CorsFilter로 흩어져 있던 CORS 설정을 한 곳으로 통일
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList(allowedOrigins));
        configuration.setAllowedMethods(List.of("*"));
        // refresh token httpOnly 쿠키를 주고받으려면 자격 증명 포함이 필요
        // (allowedOrigins가 명시적 목록이라 와일드카드 제약과 충돌하지 않음)
        configuration.setAllowCredentials(true);
        configuration.setAllowedHeaders(List.of("*"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    private void writeErrorResponse(
            jakarta.servlet.http.HttpServletResponse response,
            int status,
            String code,
            String message
    ) throws java.io.IOException {

        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");

        response.getWriter().write(
                """
                {"code":"%s","message":"%s","timestamp":"%s"}
                """.formatted(code, message, LocalDateTime.now()).strip()
        );
    }

}
