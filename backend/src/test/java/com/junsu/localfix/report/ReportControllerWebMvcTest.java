package com.junsu.localfix.report;

import com.junsu.localfix.ai.DuplicateService;
import com.junsu.localfix.common.exception.ReportNotFoundException;
import com.junsu.localfix.config.SecurityConfig;
import com.junsu.localfix.security.JwtFilter;
import com.junsu.localfix.security.JwtUtil;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ReportController.class)
@Import({SecurityConfig.class, JwtFilter.class, JwtUtil.class})
class ReportControllerWebMvcTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ReportService reportService;

    @MockitoBean
    private DuplicateService duplicateService;

    @Test
    @WithMockUser(username = "user1", roles = "USER")
    void 존재하지_않는_신고_조회는_404를_반환한다() throws Exception {

        given(reportService.findById(999L))
                .willThrow(new ReportNotFoundException("해당 신고를 찾을 수 없습니다. ID : 999"));

        mockMvc.perform(get("/reports/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("REPORT_NOT_FOUND"));
    }

    @Test
    @WithMockUser(username = "user1", roles = "USER")
    void 필수값이_비어있으면_400과_필드_에러를_반환한다() throws Exception {

        mockMvc.perform(post("/reports")
                        .with(csrf())
                        .contentType("application/json")
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors").isArray())
                .andExpect(jsonPath("$.errors[?(@.field == 'title')]").exists());
    }

    @Test
    void 인증되지_않은_요청은_신고_등록을_거부한다() throws Exception {

        // SecurityConfig의 authenticationEntryPoint가 인증 자체가 없는 요청을 401로 응답한다.
        // (인증은 됐지만 권한이 부족한 경우는 accessDeniedHandler가 403으로 별도 응답)
        mockMvc.perform(post("/reports")
                        .with(csrf())
                        .contentType("application/json")
                        .content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "user1", roles = "USER")
    void 일반_사용자는_신고_상태를_변경할_수_없다() throws Exception {

        mockMvc.perform(patch("/reports/1/status")
                        .with(csrf())
                        .param("status", "처리중"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin1", roles = "ADMIN")
    void 관리자는_신고_상태를_변경할_수_있다() throws Exception {

        mockMvc.perform(patch("/reports/1/status")
                        .with(csrf())
                        .param("status", "처리중"))
                .andExpect(status().isNoContent());

        verify(reportService).updateStatus(1L, ReportStatus.처리중);
    }
}
