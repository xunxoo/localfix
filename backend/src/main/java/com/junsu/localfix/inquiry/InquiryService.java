package com.junsu.localfix.inquiry;

import com.junsu.localfix.common.exception.AccessDeniedException;
import com.junsu.localfix.common.exception.InquiryNotFoundException;
import com.junsu.localfix.common.exception.InvalidStateException;
import com.junsu.localfix.inquiry.dto.InquiryCreateRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class InquiryService {

    private final InquiryRepository inquiryRepository;

    public InquiryService(
            InquiryRepository inquiryRepository
    ) {
        this.inquiryRepository = inquiryRepository;
    }

    // ==========================
    // 문의 등록 (JWT)
    // ==========================
    public Inquiry save(
            InquiryCreateRequest request,
            String loginId
    ) {

        Inquiry inquiry = Inquiry.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .category(request.getCategory())
                .writer(loginId)
                .status("대기")
                .build();

        return inquiryRepository.save(inquiry);

    }

    // ==========================
    // 전체 조회
    // ==========================
    public List<Inquiry> findAll() {
        return inquiryRepository.findAll();
    }

    // ==========================
    // 내 문의 조회
    // ==========================
    public List<Inquiry> findByWriter(
            String writer
    ) {
        return inquiryRepository.findByWriter(writer);
    }

    // ==========================
    // 상세 조회
    // ==========================
    public Inquiry findById(
            Long id
    ) {

        return inquiryRepository.findById(id)
                .orElseThrow(() ->
                        new InquiryNotFoundException("문의를 찾을 수 없습니다.")
                );

    }

    // ==========================
    // 문의 수정 (본인만)
    // ==========================
    public void update(
            Long id,
            InquiryCreateRequest request,
            String loginId
    ) {

        Inquiry inquiry = findById(id);

        if (!inquiry.getWriter().equals(loginId)) {
            throw new AccessDeniedException(
                    "본인 문의만 수정할 수 있습니다."
            );
        }

        if (!"대기".equals(inquiry.getStatus())) {
            throw new InvalidStateException(
                    "답변 완료된 문의는 수정할 수 없습니다."
            );
        }

        inquiry.update(
                request.getTitle(),
                request.getContent(),
                request.getCategory()
        );

    }

    // ==========================
    // 문의 삭제 (본인만)
    // ==========================
    public void delete(
            Long id,
            String loginId
    ) {

        Inquiry inquiry = findById(id);

        if (!inquiry.getWriter().equals(loginId)) {
            throw new AccessDeniedException(
                    "본인 문의만 삭제할 수 있습니다."
            );
        }

        if (!"대기".equals(inquiry.getStatus())) {
            throw new InvalidStateException(
                    "답변 완료된 문의는 삭제할 수 없습니다."
            );
        }

        inquiryRepository.delete(inquiry);

    }

    // ==========================
    // 관리자 답변 등록
    // ==========================
    public void answer(
            Long id,
            String answer
    ) {

        Inquiry inquiry = findById(id);

        // 이미 답변된 문의는 다시 답변 불가
        if ("답변완료".equals(inquiry.getStatus())) {
            throw new InvalidStateException("이미 답변이 등록된 문의입니다.");
        }

        inquiry.answer(answer);

    }

}