package com.junsu.localfix.report;

import com.junsu.localfix.common.exception.AccessDeniedException;
import com.junsu.localfix.common.exception.InvalidRequestException;
import com.junsu.localfix.common.exception.InvalidStateException;
import com.junsu.localfix.common.exception.ReportNotFoundException;
import com.junsu.localfix.report.dto.ReportCreateRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class ReportServiceTest {

    @Mock
    private ReportRepository reportRepository;

    private ReportService reportService;

    @BeforeEach
    void setUp() {
        reportService = new ReportService(reportRepository);
    }

    private Report newReport(String writer) {
        return new Report(
                "제목", "내용", ReportCategory.도로파손, "image.jpg",
                ScoreLabel.보통, Priority.보통, "도로관리과", "AI 판단 이유", writer
        );
    }

    private ReportCreateRequest newRequest() {
        ReportCreateRequest request = new ReportCreateRequest();
        request.setTitle("제목");
        request.setContent("내용");
        request.setCategory("도로파손");
        request.setImageUrl("image.jpg");
        request.setLatitude(37.5);
        request.setLongitude(127.0);
        request.setAddress("서울시 어딘가");
        request.setDepartment("도로관리과");
        request.setReason("AI 판단 이유");
        request.setScoreLabel("보통");
        request.setPriority("보통");
        return request;
    }

    @Test
    void findById_존재하지_않으면_예외() {

        given(reportRepository.findById(1L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> reportService.findById(1L))
                .isInstanceOf(ReportNotFoundException.class);
    }

    @Test
    void updateStatus_처리완료에서_접수로_되돌릴_수_없다() {

        Report report = newReport("user1");
        report.changeStatus(ReportStatus.처리완료);

        given(reportRepository.findById(1L)).willReturn(Optional.of(report));

        assertThatThrownBy(() -> reportService.updateStatus(1L, ReportStatus.접수))
                .isInstanceOf(InvalidStateException.class);

        assertThat(report.getStatus()).isEqualTo(ReportStatus.처리완료);
    }

    @Test
    void updateStatus_처리완료_상태는_다른_상태로도_변경할_수_없다() {

        Report report = newReport("user1");
        report.changeStatus(ReportStatus.처리완료);

        given(reportRepository.findById(1L)).willReturn(Optional.of(report));

        assertThatThrownBy(() -> reportService.updateStatus(1L, ReportStatus.처리중))
                .isInstanceOf(InvalidStateException.class);

        assertThat(report.getStatus()).isEqualTo(ReportStatus.처리완료);
    }

    @Test
    void updateStatus_정상_전이는_허용된다() {

        Report report = newReport("user1");
        given(reportRepository.findById(1L)).willReturn(Optional.of(report));

        reportService.updateStatus(1L, ReportStatus.처리중);

        assertThat(report.getStatus()).isEqualTo(ReportStatus.처리중);
    }

    @Test
    void delete_본인이_아니면_예외() {

        Report report = newReport("owner");
        given(reportRepository.findById(1L)).willReturn(Optional.of(report));

        assertThatThrownBy(() -> reportService.delete(1L, "other"))
                .isInstanceOf(AccessDeniedException.class);

        verify(reportRepository, never()).delete(any());
    }

    @Test
    void delete_본인이면_삭제된다() {

        Report report = newReport("owner");
        given(reportRepository.findById(1L)).willReturn(Optional.of(report));

        reportService.delete(1L, "owner");

        verify(reportRepository).delete(report);
    }

    @Test
    void update_본인이_아니면_예외() {

        Report report = newReport("owner");
        given(reportRepository.findById(1L)).willReturn(Optional.of(report));

        assertThatThrownBy(() -> reportService.update(1L, newRequest(), "other"))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void update_접수_상태가_아니면_수정할_수_없다() {

        Report report = newReport("owner");
        report.changeStatus(ReportStatus.처리중);

        given(reportRepository.findById(1L)).willReturn(Optional.of(report));

        assertThatThrownBy(() -> reportService.update(1L, newRequest(), "owner"))
                .isInstanceOf(InvalidStateException.class);
    }

    @Test
    void save_유효하지_않은_카테고리면_예외() {

        ReportCreateRequest request = newRequest();
        request.setCategory("존재하지않는카테고리");

        assertThatThrownBy(() -> reportService.save(request, "owner"))
                .isInstanceOf(InvalidRequestException.class);

        verify(reportRepository, never()).save(any());
    }

    @Test
    void save_정상_요청이면_작성자와_함께_저장된다() {

        ReportCreateRequest request = newRequest();

        given(reportRepository.save(any(Report.class)))
                .willAnswer(invocation -> invocation.getArgument(0));

        Report saved = reportService.save(request, "owner");

        ArgumentCaptor<Report> captor = ArgumentCaptor.forClass(Report.class);
        verify(reportRepository).save(captor.capture());

        assertThat(captor.getValue().getWriter()).isEqualTo("owner");
        assertThat(captor.getValue().getStatus()).isEqualTo(ReportStatus.접수);
        assertThat(saved.getCategory()).isEqualTo(ReportCategory.도로파손);
    }
}
