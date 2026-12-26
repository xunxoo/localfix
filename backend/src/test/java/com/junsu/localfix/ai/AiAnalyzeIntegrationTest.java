package com.junsu.localfix.ai;

import com.junsu.localfix.common.exception.AiAnalysisException;
import com.junsu.localfix.report.Priority;
import com.junsu.localfix.report.Report;
import com.junsu.localfix.report.ReportCategory;
import com.junsu.localfix.report.ReportRepository;
import com.junsu.localfix.report.ScoreLabel;
import com.junsu.localfix.storage.StorageService;
import com.zaxxer.hikari.HikariDataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// 실제 필터, 컨트롤러, DB(H2)를 거치고 Gemini HTTP 호출만 가짜로 바꾼다
@SpringBootTest
@AutoConfigureMockMvc
class AiAnalyzeIntegrationTest {

    private static final String REQUEST = """
            {"imageUrl":"ai-test.jpg","latitude":37.5,"longitude":127.0,"address":"서울"}
            """;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private StorageService storageService;

    @Autowired
    private HikariDataSource dataSource;

    @Autowired
    private AiDailyLimiter aiDailyLimiter;

    @MockitoBean
    private GeminiClient geminiClient;

    private String geminiResponse(String json) {
        return "{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"" + json.replace("\"", "\\\"") + "\"}]}}]}";
    }

    @Test
    void Gemini를_기다리는_동안_DB_연결을_잡고_있지_않는다() throws Exception {

        storageService.save("ai-test.jpg", new byte[]{1}, "image/jpeg");

        Report nearby = new Report(
                "기존 신고", "내용", ReportCategory.도로파손, "ai-test.jpg",
                ScoreLabel.보통, Priority.보통, "도로과", "이유", "writer1"
        );
        nearby.setLocation(37.5, 127.0, "서울");
        Long nearbyId = reportRepository.save(nearby).getId();

        List<Integer> activeConnections = new ArrayList<>();

        given(geminiClient.generateContent(any())).willAnswer(invocation -> {
            activeConnections.add(dataSource.getHikariPoolMXBean().getActiveConnections());
            return activeConnections.size() == 1
                    ? geminiResponse("{\"title\":\"t\",\"content\":\"c\",\"category\":\"도로파손\"}")
                    : geminiResponse("{\"duplicate\":true,\"duplicateReportId\":" + nearbyId + "}");
        });

        mockMvc.perform(post("/ai/analyze").with(user("aitest1"))
                        .contentType("application/json").content(REQUEST))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.duplicate").value(true));

        // 분석 한 번, 중복 비교 한 번
        assertThat(activeConnections).containsExactly(0, 0);
    }

    @Test
    void Gemini가_실패하면_쉬운_안내만_보낸다() throws Exception {

        storageService.save("ai-test.jpg", new byte[]{1}, "image/jpeg");
        given(geminiClient.generateContent(any())).willReturn("{\"error\":\"internal detail\"}");

        mockMvc.perform(post("/ai/analyze").with(user("aitest2"))
                        .contentType("application/json").content(REQUEST))
                .andExpect(status().isBadGateway())
                .andExpect(jsonPath("$.message").value(new AiAnalysisException().getMessage()));
    }

    @Test
    void 하루_횟수를_다_쓰면_429와_안내를_보낸다() throws Exception {

        while (aiDailyLimiter.tryUse("aitest3")) {
            // 남은 횟수를 모두 쓴다
        }

        mockMvc.perform(post("/ai/analyze").with(user("aitest3"))
                        .contentType("application/json").content(REQUEST))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.code").value("AI_DAILY_LIMIT"));
    }
}
