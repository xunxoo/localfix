package com.junsu.localfix.security;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RefreshTokenRepository
        extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByTokenHash(
            String tokenHash
    );

    // 벌크 삭제 쿼리라 엔티티 로드/스테일 체크가 없다 —
    // 동시 rotation 요청 중 하나가 먼저 지워도 나머지는 0건으로 조용히 끝난다
    long deleteByTokenHash(
            String tokenHash
    );
}
