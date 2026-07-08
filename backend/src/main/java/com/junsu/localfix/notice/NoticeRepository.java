package com.junsu.localfix.notice;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NoticeRepository extends JpaRepository<Notice, Long> {

    // 공지 목록 (최신순)
    List<Notice> findAllByOrderByCreatedAtDesc();

    // 상단 고정 공지
    List<Notice> findByPinnedTrueOrderByCreatedAtDesc();

    // 메인 팝업 공지
    Optional<Notice> findFirstByPopupTrueOrderByCreatedAtDesc();

}