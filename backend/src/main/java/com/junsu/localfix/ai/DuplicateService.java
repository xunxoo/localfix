package com.junsu.localfix.ai;

import com.junsu.localfix.ai.dto.AiDuplicateResult;
import com.junsu.localfix.report.dto.DuplicateCheckResponse;
import com.junsu.localfix.report.Report;
import com.junsu.localfix.report.dto.ReportCreateRequest;
import com.junsu.localfix.report.ReportRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@Transactional(readOnly = true)
public class DuplicateService {

    private final ReportRepository reportRepository;
    private final GeminiService geminiService;

    public DuplicateService(ReportRepository reportRepository, GeminiService geminiService) {
        this.reportRepository = reportRepository;
        this.geminiService = geminiService;
    }

    // 기존 단순 카테고리/거리 메서드 대체를 위한 새로운 정밀 통합 메서드
    public DuplicateCheckResponse checkDuplicateReport(ReportCreateRequest request) {

        DuplicateJudgement judgement = judgeDuplicate(
                request.getImageUrl(),
                request.getCategory(),
                request.getTitle(),
                request.getContent(),
                request.getLatitude(),
                request.getLongitude()
        );

        if (judgement.isDuplicate()) {

            Report matched = judgement.getMatchedReport();

            return new DuplicateCheckResponse(
                    true,
                    matched.getTitle(),
                    matched.getStatus().name(),
                    judgement.isAiCheckSkipped()
            );

        }

        return new DuplicateCheckResponse(
                false,
                null,
                null,
                judgement.isAiCheckSkipped()
        );
    }

    // 후보 조회(100m + 같은 카테고리 + 접수/처리중) -> Gemini AI 이미지/텍스트 비교 ->
    // 매칭된 기존 신고 확정까지 한 번에 처리하는 공용 파이프라인.
    // 사진 업로드 직후 미리보기(GeminiController.analyze)와 분석 생략 등록(checkDuplicateReport)
    // 둘 다 이 메서드 하나로 판정한다.
    public DuplicateJudgement judgeDuplicate(
            String imageUrl,
            String category,
            String title,
            String content,
            Double latitude,
            Double longitude
    ) {

        // 1. 위경도 기반 반경 100m + 같은 카테고리 + 접수/처리중 상태인 후보 목록 최대 5건 조회
        List<Report> nearbyReports = reportRepository.findNearbyReportsWithin100m(
                latitude, longitude, normalizeCategory(category)
        );

        // 2. 주변에 조회되는 데이터가 아예 없다면 즉시 무효(False) 반환
        if (nearbyReports.isEmpty()) {
            return DuplicateJudgement.notDuplicate(false);
        }

        // 3. 후보가 존재한다면 Gemini AI 멀티모달 비교 수행 (후보 전체를 한 번의 호출로 비교)
        AiDuplicateResult aiResult = geminiService.checkDuplicateWithAi(
                imageUrl,
                category,
                title,
                content,
                nearbyReports
        );

        // 4. AI가 중복이라고 판단한 경우
        if (aiResult.isDuplicate() && aiResult.getDuplicateReportId() != null) {

            Report matched = nearbyReports.stream()
                    .filter(r -> r.getId().equals(aiResult.getDuplicateReportId()))
                    .findFirst()
                    .orElse(null);

            if (matched != null) {

                log.info(
                        "[중복 판정 - Gemini AI 비교] 신규(category={}) <-> 기존 ID={}(title={}, category={}) / AI reason={}",
                        category,
                        matched.getId(),
                        matched.getTitle(),
                        matched.getCategory(),
                        aiResult.getReason()
                );

                return DuplicateJudgement.duplicate(matched, aiResult.isAiCheckSkipped());

            }

        }

        // 5. 중복이 아닌 경우
        return DuplicateJudgement.notDuplicate(aiResult.isAiCheckSkipped());
    }

    // 등록 전 단계에서 넘어온 category는 아직 enum 검증(ReportService.parseCategory)을
    // 거치기 전이라, 앞뒤 공백 정도는 여기서 상쇄해 쿼리 비교가 어긋나지 않게 한다.
    private String normalizeCategory(String category) {
        return category == null ? null : category.trim();
    }

}
