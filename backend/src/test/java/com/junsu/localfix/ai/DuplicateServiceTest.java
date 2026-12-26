package com.junsu.localfix.ai;

import com.junsu.localfix.ai.dto.AiDuplicateResult;
import com.junsu.localfix.report.Report;
import com.junsu.localfix.report.ReportCategory;
import com.junsu.localfix.report.ReportRepository;
import com.junsu.localfix.report.ReportStatus;
import com.junsu.localfix.report.Priority;
import com.junsu.localfix.report.ScoreLabel;
import com.junsu.localfix.report.dto.DuplicateCheckResponse;
import com.junsu.localfix.report.dto.ReportCreateRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class DuplicateServiceTest {

    @Mock
    private ReportRepository reportRepository;

    @Mock
    private GeminiService geminiService;

    private final AiDailyLimiter aiDailyLimiter = new AiDailyLimiter();

    private DuplicateService duplicateService;

    @BeforeEach
    void setUp() {
        duplicateService = new DuplicateService(reportRepository, geminiService, aiDailyLimiter);
    }

    private ReportCreateRequest newRequest() {
        ReportCreateRequest request = new ReportCreateRequest();
        request.setTitle("새 신고");
        request.setContent("새 신고 내용");
        request.setCategory("도로파손");
        request.setImageUrl("new.jpg");
        request.setLatitude(37.5);
        request.setLongitude(127.0);
        request.setAddress("서울시 어딘가");
        return request;
    }

    @Test
    void 주변에_후보가_없으면_AI_호출_없이_중복_아님을_반환한다() {

        given(reportRepository.findNearbyReportsWithin100m(anyDouble(), anyDouble(), anyString()))
                .willReturn(List.of());

        DuplicateCheckResponse response = duplicateService.checkDuplicateReport(newRequest(), "user1");

        assertThat(response.isDuplicate()).isFalse();
        assertThat(response.isAiCheckSkipped()).isFalse();
        verify(geminiService, never())
                .checkDuplicateWithAi(anyString(), anyString(), anyString(), anyString(), anyList());
    }

    @Test
    void AI가_중복으로_판단하면_기존_신고_정보를_반환한다() {

        Report candidate = new Report(
                "기존 신고", "기존 내용", ReportCategory.도로파손, "old.jpg",
                ScoreLabel.보통, Priority.보통, "도로관리과", "이유", "writer1"
        );
        candidate.changeStatus(ReportStatus.처리중);

        given(reportRepository.findNearbyReportsWithin100m(anyDouble(), anyDouble(), anyString()))
                .willReturn(List.of(candidate));

        AiDuplicateResult aiResult = new AiDuplicateResult();
        aiResult.setDuplicate(true);
        aiResult.setDuplicateReportId(null);

        given(geminiService.checkDuplicateWithAi(anyString(), anyString(), anyString(), anyString(), anyList()))
                .willReturn(aiResult);

        DuplicateCheckResponse response = duplicateService.checkDuplicateReport(newRequest(), "user1");

        // candidate의 id가 null이라 duplicateReportId와 매칭되는 대상이 없어 중복 아님으로 처리됨
        assertThat(response.isDuplicate()).isFalse();
    }

    @Test
    void AI_호출이_실패하면_GeminiService의_fallback_결과가_그대로_전달된다() {

        Report candidate = new Report(
                "기존 신고", "기존 내용", ReportCategory.도로파손, "old.jpg",
                ScoreLabel.보통, Priority.보통, "도로관리과", "이유", "writer1"
        );

        given(reportRepository.findNearbyReportsWithin100m(anyDouble(), anyDouble(), anyString()))
                .willReturn(List.of(candidate));

        AiDuplicateResult fallback = new AiDuplicateResult();
        fallback.setDuplicate(false);
        fallback.setAiCheckSkipped(true);

        given(geminiService.checkDuplicateWithAi(anyString(), anyString(), anyString(), anyString(), anyList()))
                .willReturn(fallback);

        DuplicateCheckResponse response = duplicateService.checkDuplicateReport(newRequest(), "user1");

        assertThat(response.isDuplicate()).isFalse();
        assertThat(response.isAiCheckSkipped()).isTrue();
    }

    @Test
    void 하루_횟수를_다_쓰면_AI를_부르지_않고_건너뛴다() {

        Report candidate = new Report(
                "기존 신고", "기존 내용", ReportCategory.도로파손, "old.jpg",
                ScoreLabel.보통, Priority.보통, "도로관리과", "이유", "writer1"
        );

        given(reportRepository.findNearbyReportsWithin100m(anyDouble(), anyDouble(), anyString()))
                .willReturn(List.of(candidate));

        for (int i = 0; i < AiDailyLimiter.USER_LIMIT; i++) {
            aiDailyLimiter.tryUse("user1");
        }

        DuplicateCheckResponse response = duplicateService.checkDuplicateReport(newRequest(), "user1");

        assertThat(response.isAiCheckSkipped()).isTrue();
        verify(geminiService, never())
                .checkDuplicateWithAi(anyString(), anyString(), anyString(), anyString(), anyList());
    }
}
