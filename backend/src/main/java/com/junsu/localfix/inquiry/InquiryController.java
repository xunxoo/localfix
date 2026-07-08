package com.junsu.localfix.inquiry;

import com.junsu.localfix.common.dto.IdResponse;
import com.junsu.localfix.common.exception.AccessDeniedException;
import com.junsu.localfix.inquiry.dto.InquiryCreateRequest;
import com.junsu.localfix.inquiry.dto.InquiryResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class InquiryController {

    private final InquiryService inquiryService;

    public InquiryController(
            InquiryService inquiryService
    ) {
        this.inquiryService = inquiryService;
    }

    // ==========================
    // 문의 등록
    // ==========================
    @PostMapping("/inquiries")
    public ResponseEntity<IdResponse> createInquiry(
            @Valid @RequestBody InquiryCreateRequest request,
            Authentication authentication
    ) {

        String loginId = authentication.getName();

        Inquiry saved = inquiryService.save(request, loginId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(new IdResponse(saved.getId()));

    }

    // ==========================
    // 문의 수정
    // ==========================
    @PutMapping("/inquiries/{id}")
    public ResponseEntity<Void> updateInquiry(

            @PathVariable Long id,

            @Valid @RequestBody InquiryCreateRequest request,

            Authentication authentication

    ) {

        String loginId = authentication.getName();

        inquiryService.update(id, request, loginId);

        return ResponseEntity.noContent().build();

    }

    // ==========================
    // 문의 삭제
    // ==========================
    @DeleteMapping("/inquiries/{id}")
    public ResponseEntity<Void> deleteInquiry(

            @PathVariable Long id,

            Authentication authentication

    ) {

        String loginId = authentication.getName();

        inquiryService.delete(id, loginId);

        return ResponseEntity.noContent().build();

    }

    // ==========================
    // 전체 문의 조회 (관리자 페이지)
    // ==========================
    @GetMapping("/inquiries")
    public List<InquiryResponse> inquiries() {

        return inquiryService.findAll()
                .stream()
                .map(InquiryResponse::from)
                .toList();

    }

    // ==========================
    // 내 문의 조회
    // ==========================
    @GetMapping("/inquiries/my")
    public List<InquiryResponse> myInquiries(
            Authentication authentication
    ) {

        String loginId = authentication.getName();

        return inquiryService.findByWriter(loginId)
                .stream()
                .map(InquiryResponse::from)
                .toList();

    }

    // ==========================
    // 문의 상세 조회 (작성자 본인 또는 관리자)
    // ==========================
    @GetMapping("/inquiries/{id}")
    public InquiryResponse inquiry(

            @PathVariable Long id,

            Authentication authentication

    ) {

        Inquiry inquiry = inquiryService.findById(id);

        boolean isAdmin = authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN")
                );

        boolean isWriter = inquiry.getWriter().equals(authentication.getName());

        if (!isWriter && !isAdmin) {
            throw new AccessDeniedException("본인 문의만 조회할 수 있습니다.");
        }

        return InquiryResponse.from(inquiry);

    }

    // ==========================
    // 관리자 답변 등록
    // ==========================
    @PatchMapping("/inquiries/{id}/answer")
    public ResponseEntity<Void> answerInquiry(

            @PathVariable Long id,

            @RequestParam String answer,

            Authentication authentication

    ) {

        boolean isAdmin = authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN")
                );

        if (!isAdmin) {
            throw new AccessDeniedException("관리자만 답변을 등록할 수 있습니다.");
        }

        inquiryService.answer(id, answer);

        return ResponseEntity.noContent().build();

    }

}
