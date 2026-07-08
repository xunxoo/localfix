package com.junsu.localfix.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.UnsupportedJwtException;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;

@Slf4j
@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private long expiration;

    private Key key;

    @PostConstruct
    public void init() {
        key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    // JWT 생성
    public String generateToken(String loginId, String role) {
        return generateToken(loginId, role, expiration);
    }

    // 만료 시간을 직접 지정하는 JWT 생성 (예: 이미지 접근용 단명 토큰)
    public String generateToken(String subject, String role, long ttlMillis) {

        Date now = new Date();

        Date expiry = new Date(now.getTime() + ttlMillis);

        return Jwts.builder()
                .setSubject(subject)
                .claim("role", role)
                .setIssuedAt(now)
                .setExpiration(expiry)
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    // 로그인 아이디 추출
    public String getLoginId(String token) {

        return parseClaims(token).getSubject();
    }

    // 권한(role) 추출
    public String getRole(String token) {

        return parseClaims(token).get("role", String.class);
    }

    private Claims parseClaims(String token) {

        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    // 토큰 검증
    public boolean validateToken(String token) {

        try {

            Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token);

            return true;

        } catch (ExpiredJwtException e) {

            log.info("만료된 JWT 토큰입니다: {}", e.getMessage());

        } catch (MalformedJwtException | SignatureException | UnsupportedJwtException e) {

            log.warn("유효하지 않은 JWT 토큰입니다: {}", e.getMessage());

        } catch (IllegalArgumentException e) {

            log.warn("JWT 토큰이 비어있거나 형식이 잘못되었습니다: {}", e.getMessage());

        }

        return false;

    }

}
