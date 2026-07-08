package com.junsu.localfix.inquiry;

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

import java.time.LocalDateTime;

import static org.mockito.BDDMockito.given;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(InquiryController.class)
@Import({SecurityConfig.class, JwtFilter.class, JwtUtil.class})
class InquiryControllerWebMvcTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private InquiryService inquiryService;

    @Test
    @WithMockUser(username = "user1", roles = "USER")
    void 회원은_전체_문의_목록을_조회할_수_없다() throws Exception {

        mockMvc.perform(get("/inquiries"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin1", roles = "ADMIN")
    void 관리자는_문의_등록을_할_수_없다() throws Exception {

        mockMvc.perform(post("/inquiries")
                        .with(csrf())
                        .contentType("application/json")
                        .content("""
                                {
                                    "title": "제목",
                                    "content": "내용",
                                    "category": "기타"
                                }
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "user2", roles = "USER")
    void 본인이_아닌_문의_상세를_조회하면_403을_반환한다() throws Exception {

        Inquiry inquiry = Inquiry.builder()
                .id(1L)
                .title("제목")
                .content("내용")
                .category("기타")
                .writer("user1")
                .status("대기")
                .createdAt(LocalDateTime.now())
                .build();

        given(inquiryService.findById(1L)).willReturn(inquiry);

        mockMvc.perform(get("/inquiries/1"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCESS_DENIED"));
    }
}
