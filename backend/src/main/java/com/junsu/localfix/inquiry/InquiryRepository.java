package com.junsu.localfix.inquiry;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InquiryRepository
        extends JpaRepository<Inquiry, Long> {

    // 내가 작성한 문의 조회
    List<Inquiry> findByWriter(String writer);

}