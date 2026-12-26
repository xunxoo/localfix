package com.junsu.localfix.security;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

// 로그인/회원가입 브루트포스, AI(Gemini) 비용 남용 방어용 in-memory rate limiter.
// 단일 인스턴스 배포 전제라 Redis 없이 Caffeine 캐시 하나로 충분 (다중 인스턴스로
// 확장 시에는 분산 스토어로 교체 필요).
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private record Rule(String method, String path, int capacity, boolean perUser) {

        Bucket newBucket() {

            Bandwidth limit = Bandwidth.builder()
                    .capacity(capacity)
                    .refillIntervally(capacity, Duration.ofMinutes(1))
                    .build();

            return Bucket.builder().addLimit(limit).build();
        }
    }

    private static final List<Rule> RULES = List.of(
            new Rule("POST", "/auth/login", 5, false),
            new Rule("POST", "/auth/register", 5, false),
            new Rule("POST", "/ai/analyze", 3, true),
            new Rule("POST", "/reports/check-duplicate", 3, true)
    );

    private final Cache<String, Bucket> buckets = Caffeine.newBuilder()
            .expireAfterAccess(Duration.ofMinutes(10))
            .maximumSize(100_000)
            .build();

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        Rule rule = matchRule(request);

        if (rule == null) {
            filterChain.doFilter(request, response);
            return;
        }

        String key = resolveKey(rule, request);

        // 인증 사용자 기준 규칙인데 아직 인증되지 않은 요청은 이 필터의 관심사가 아님
        // (뒤이은 인가 단계에서 401/403으로 처리되며, 컨트롤러/Gemini 호출까지 가지 않음)
        if (key == null) {
            filterChain.doFilter(request, response);
            return;
        }

        Bucket bucket = buckets.get(key, k -> rule.newBucket());
        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);

        if (probe.isConsumed()) {
            filterChain.doFilter(request, response);
            return;
        }

        long retryAfterSeconds = Math.max(1, probe.getNanosToWaitForRefill() / 1_000_000_000L);

        response.setStatus(429);
        response.setHeader("Retry-After", String.valueOf(retryAfterSeconds));
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write(
                """
                {"code":"TOO_MANY_REQUESTS","message":"요청이 너무 많습니다. 잠시 후 다시 시도해주세요.","timestamp":"%s"}
                """.formatted(LocalDateTime.now()).strip()
        );
    }

    private Rule matchRule(HttpServletRequest request) {

        for (Rule rule : RULES) {

            if (rule.method().equals(request.getMethod())
                    && rule.path().equals(request.getRequestURI())) {

                return rule;
            }
        }

        return null;
    }

    private String resolveKey(Rule rule, HttpServletRequest request) {

        if (!rule.perUser()) {
            return rule.path() + ":ip:" + clientIp(request);
        }

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getName())) {
            return null;
        }

        return rule.path() + ":user:" + authentication.getName();
    }

    private String clientIp(HttpServletRequest request) {

        String forwardedFor = request.getHeader("X-Forwarded-For");

        // 맨 뒤 값이 우리 nginx가 적은 실제 접속 IP다. 앞쪽 값은 사용자가 꾸며 보낼 수 있다
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.substring(forwardedFor.lastIndexOf(',') + 1).trim();
        }

        return request.getRemoteAddr();
    }
}
