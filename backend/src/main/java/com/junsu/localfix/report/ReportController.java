package com.junsu.localfix.report;

import com.junsu.localfix.ai.DuplicateService;
import com.junsu.localfix.common.dto.IdResponse;
import com.junsu.localfix.report.dto.DuplicateCheckResponse;
import com.junsu.localfix.report.dto.ReportCreateRequest;
import com.junsu.localfix.report.dto.ReportResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class ReportController {

    private final ReportService reportService;
    private final DuplicateService duplicateService;

    public ReportController(
            ReportService reportService,
            DuplicateService duplicateService
    ) {
        this.reportService = reportService;
        this.duplicateService = duplicateService;
    }

    // 전체 신고 조회 (로그인 필요 — SecurityConfig의 anyRequest().authenticated() 적용 대상)
    @GetMapping("/reports")
    public List<ReportResponse> reports() {

        return reportService.findAll()
                .stream()
                .map(ReportResponse::from)
                .toList();

    }

    // 내 신고 조회 (JWT)
    @GetMapping("/reports/my")
    public List<ReportResponse> myReports(
            Authentication authentication
    ) {

        String loginId = authentication.getName();

        return reportService.findByWriter(loginId)
                .stream()
                .map(ReportResponse::from)
                .toList();

    }

    // 신고 상세
    @GetMapping("/reports/{id}")
    public ReportResponse report(
            @PathVariable Long id
    ) {

        return ReportResponse.from(reportService.findById(id));

    }

    // 신고 등록
    @PostMapping("/reports")
    public ResponseEntity<IdResponse> createReport(
            @Valid @RequestBody ReportCreateRequest request,
            Authentication authentication
    ) {

        String loginId = authentication.getName();

        Report saved = reportService.save(request, loginId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(new IdResponse(saved.getId()));

    }

    // 신고 수정
    @PutMapping("/reports/{id}")
    public ResponseEntity<Void> updateReport(

            @PathVariable Long id,

            @Valid @RequestBody ReportCreateRequest request,

            Authentication authentication

    ) {

        String loginId = authentication.getName();

        reportService.update(id, request, loginId);

        return ResponseEntity.noContent().build();

    }

    // AI 중복 검사 (로그인 필요 — 비용 공격 방지)
    @PostMapping("/reports/check-duplicate")
    public DuplicateCheckResponse checkDuplicate(
            @RequestBody ReportCreateRequest request,
            Authentication authentication
    ) {

        return duplicateService.checkDuplicateReport(request, authentication.getName());

    }

    // 상태 변경 (관리자)
    @PatchMapping("/reports/{id}/status")
    public ResponseEntity<Void> updateStatus(

            @PathVariable Long id,

            @RequestParam ReportStatus status

    ) {

        reportService.updateStatus(id, status);

        return ResponseEntity.noContent().build();

    }

    // 삭제
    @DeleteMapping("/reports/{id}")
    public ResponseEntity<Void> deleteReport(

            @PathVariable Long id,

            Authentication authentication

    ) {

        String loginId = authentication.getName();

        reportService.delete(id, loginId);

        return ResponseEntity.noContent().build();

    }

}
