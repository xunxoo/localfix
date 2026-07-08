package com.junsu.localfix.security;

import com.junsu.localfix.common.exception.InvalidRefreshTokenException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.UUID;

@Service
@Transactional
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;

    @Value("${jwt.refresh-expiration}")
    private long refreshExpirationMillis;

    public RefreshTokenService(RefreshTokenRepository refreshTokenRepository) {
        this.refreshTokenRepository = refreshTokenRepository;
    }

    // 로그인 시 새 refresh token 발급
    public String issue(Long userId) {

        String rawToken = UUID.randomUUID().toString();

        refreshTokenRepository.save(new RefreshToken(
                userId,
                hash(rawToken),
                LocalDateTime.now().plus(Duration.ofMillis(refreshExpirationMillis))
        ));

        return rawToken;
    }

    // refresh 요청 시 검증 후 폐기 + 새 토큰 발급 (rotation)
    // 사용된 refresh token은 검증 결과와 무관하게 먼저 폐기해 재사용을 차단한다.
    // 삭제는 벌크 쿼리(deleteByTokenHash)로 수행한다: 동시에 같은 토큰으로 rotation이
    // 겹쳐 들어와도(예: React StrictMode 이중 effect, 다중 탭) 먼저 지운 쪽만 성공하고
    // 나머지는 삭제 건수 0으로 조용히 401 처리된다 — entity.remove() 방식은 이미 지워진
    // 행을 다시 지우려 할 때 Hibernate StaleStateException(500)을 던져 이 레이스에 취약하다.
    public RotationResult rotate(String rawToken) {

        String tokenHash = hash(rawToken);

        RefreshToken saved = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new InvalidRefreshTokenException("유효하지 않은 refresh token입니다."));

        long deletedCount = refreshTokenRepository.deleteByTokenHash(tokenHash);

        if (deletedCount == 0) {
            throw new InvalidRefreshTokenException("이미 사용되었거나 유효하지 않은 refresh token입니다.");
        }

        if (saved.isExpired()) {
            throw new InvalidRefreshTokenException("만료된 refresh token입니다.");
        }

        return new RotationResult(saved.getUserId(), issue(saved.getUserId()));
    }

    // 로그아웃 시 폐기
    public void revoke(String rawToken) {

        refreshTokenRepository.findByTokenHash(hash(rawToken))
                .ifPresent(refreshTokenRepository::delete);
    }

    public long getRefreshExpirationMillis() {
        return refreshExpirationMillis;
    }

    private String hash(String rawToken) {

        try {

            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashed = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));

            return HexFormat.of().formatHex(hashed);

        } catch (NoSuchAlgorithmException e) {

            throw new IllegalStateException("SHA-256 알고리즘을 사용할 수 없습니다.", e);

        }
    }

    public record RotationResult(Long userId, String newRawToken) {
    }
}
