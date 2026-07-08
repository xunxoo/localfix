package com.junsu.localfix.report;

import com.junsu.localfix.common.exception.AccessDeniedException;
import com.junsu.localfix.common.exception.InvalidRequestException;
import com.junsu.localfix.common.exception.InvalidStateException;
import com.junsu.localfix.common.exception.ReportNotFoundException;
import com.junsu.localfix.report.dto.ReportCreateRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ReportService {

    private final ReportRepository reportRepository;

    public ReportService(ReportRepository reportRepository) {
        this.reportRepository = reportRepository;
    }

    // 전체 조회
    public List<Report> findAll() {
        return reportRepository.findAll();
    }

    // 내 신고 조회
    public List<Report> findByWriter(String writer) {
        return reportRepository.findByWriter(writer);
    }

    // 상세 조회
    public Report findById(Long id) {

        return reportRepository.findById(id)
                .orElseThrow(() ->
                        new ReportNotFoundException(
                                "해당 신고를 찾을 수 없습니다. ID : " + id
                        ));

    }

    // 상태 변경
    public void updateStatus(Long id, ReportStatus status) {

        Report report = findById(id);

        if (!report.getStatus().canTransitionTo(status)) {
            throw new InvalidStateException(
                    "처리완료 상태에서는 상태를 변경할 수 없습니다."
            );
        }

        report.changeStatus(status);

    }

    // 삭제 (본인만 삭제 가능)
    public void delete(
            Long id,
            String loginId
    ) {

        Report report = findById(id);

        if (!report.getWriter().equals(loginId)) {
            throw new AccessDeniedException("본인 신고만 삭제할 수 있습니다.");
        }

        reportRepository.delete(report);

    }

    // ==========================
    // 신고 저장 (JWT)
    // ==========================

    public Report save(
            ReportCreateRequest request,
            String loginId
    ) {

        Report report = new Report(
                request.getTitle(),
                request.getContent(),
                parseCategory(request.getCategory()),
                request.getImageUrl(),
                parseScoreLabel(request.getScoreLabel()),
                parsePriority(request.getPriority()),
                request.getDepartment(),
                request.getReason(),
                loginId
        );

        report.setLocation(
                request.getLatitude(),
                request.getLongitude(),
                request.getAddress()
        );

        return reportRepository.save(report);

    }

    // ==========================
    // 신고 수정 (본인만)
    // ==========================

    public void update(
            Long id,
            ReportCreateRequest request,
            String loginId
    ) {

        Report report = findById(id);

        if (!report.getWriter().equals(loginId)) {
            throw new AccessDeniedException("본인 신고만 수정할 수 있습니다.");
        }

        if (report.getStatus() != ReportStatus.접수) {
            throw new InvalidStateException(
                    "접수 상태의 신고만 수정할 수 있습니다."
            );
        }

        report.update(
                request.getTitle(),
                request.getContent(),
                parseCategory(request.getCategory()),
                request.getImageUrl(),
                parseScoreLabel(request.getScoreLabel()),
                parsePriority(request.getPriority()),
                request.getDepartment(),
                request.getReason()
        );

        report.setLocation(
                request.getLatitude(),
                request.getLongitude(),
                request.getAddress()
        );

    }

    private ReportCategory parseCategory(String value) {

        try {
            return ReportCategory.valueOf(value);
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new InvalidRequestException("올바르지 않은 카테고리입니다: " + value);
        }

    }

    private ScoreLabel parseScoreLabel(String value) {

        try {
            return ScoreLabel.valueOf(value);
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new InvalidRequestException("올바르지 않은 위험도 등급입니다: " + value);
        }

    }

    private Priority parsePriority(String value) {

        try {
            return Priority.valueOf(value);
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new InvalidRequestException("올바르지 않은 우선순위입니다: " + value);
        }

    }

}
