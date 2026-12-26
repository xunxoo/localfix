package com.junsu.localfix;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.junsu.localfix.inquiry.Inquiry;
import com.junsu.localfix.inquiry.InquiryRepository;
import com.junsu.localfix.notice.Notice;
import com.junsu.localfix.notice.NoticeRepository;
import com.junsu.localfix.report.Priority;
import com.junsu.localfix.report.Report;
import com.junsu.localfix.report.ReportCategory;
import com.junsu.localfix.report.ReportRepository;
import com.junsu.localfix.report.ScoreLabel;
import com.junsu.localfix.security.RefreshToken;
import com.junsu.localfix.security.RefreshTokenRepository;
import com.junsu.localfix.user.User;
import com.junsu.localfix.user.UserRepository;
import com.junsu.localfix.user.UserRole;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.LocalDateTime;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// 다른 테스트는 H2라서 마이그레이션을 건너뛴다. 여기서는 진짜 MySQL에 V1부터 적용한다 (Docker 필요)
@SpringBootTest(properties = {
        "spring.flyway.enabled=true",
        "spring.jpa.hibernate.ddl-auto=validate"
})
@AutoConfigureMockMvc
@Testcontainers
class MySqlMigrationIntegrationTest {

    // DB 파일을 메모리에 두어 디스크를 쓰지 않는다
    @Container
    @ServiceConnection
    static MySQLContainer<?> mysql = new MySQLContainer<>("mysql:8.0")
            .withTmpFs(Map.of("/var/lib/mysql", "rw"));

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private Flyway flyway;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private InquiryRepository inquiryRepository;

    @Autowired
    private NoticeRepository noticeRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    private User saveUser(String loginId) {
        return userRepository.save(
                new User(loginId, "encoded", "테스터", loginId + "@example.com", UserRole.USER));
    }

    private Report report(String writer) {
        return new Report("제목", "내용", ReportCategory.도로파손, "a.jpg",
                ScoreLabel.보통, Priority.보통, "도로과", "이유", writer);
    }

    private Inquiry inquiry(String writer) {
        return Inquiry.builder().title("제목").content("내용").category("기타").writer(writer).build();
    }

    private void assertBlockedBy(String constraint, ThrowingCallable action) {
        assertThatThrownBy(action)
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining(constraint);
    }

    @Test
    void 빈_DB에_V1부터_V3까지_적용된다() {

        assertThat(flyway.info().applied())
                .extracting(info -> info.getVersion().getVersion())
                .startsWith("1", "2", "3");
        assertThat(flyway.info().pending()).isEmpty();
    }

    @Test
    void 없는_회원의_글과_토큰은_저장되지_않는다() {

        assertBlockedBy("fk_reports_writer", () -> reportRepository.save(report("nobody")));
        assertBlockedBy("fk_inquiry_writer", () -> inquiryRepository.save(inquiry("nobody")));
        assertBlockedBy("fk_notice_writer", () -> noticeRepository.save(
                new Notice("제목", "내용", "nobody", false, false)));
        assertBlockedBy("fk_refresh_tokens_user", () -> refreshTokenRepository.save(
                new RefreshToken(-1L, "nobody-hash", LocalDateTime.now().plusDays(1))));
    }

    @Test
    void 글쓴이가_비어_있으면_DB가_막는다() {

        assertBlockedBy("'writer' cannot be null",
                () -> jdbcTemplate.update("INSERT INTO reports (writer) VALUES (NULL)"));
        assertBlockedBy("'writer' cannot be null",
                () -> jdbcTemplate.update("INSERT INTO inquiry (writer) VALUES (NULL)"));
    }

    @Test
    void 글이_있는_회원은_못_지우고_토큰은_회원과_같이_지워진다() {

        User reporter = saveUser("fkreporter");
        reportRepository.save(report("fkreporter"));
        assertBlockedBy("fk_reports_writer", () -> userRepository.delete(reporter));

        User inquirer = saveUser("fkinquirer");
        inquiryRepository.save(inquiry("fkinquirer"));
        assertBlockedBy("fk_inquiry_writer", () -> userRepository.delete(inquirer));

        User notifier = saveUser("fknotifier");
        noticeRepository.save(new Notice("제목", "내용", "fknotifier", false, false));
        assertBlockedBy("fk_notice_writer", () -> userRepository.delete(notifier));

        User tokenOnly = saveUser("fktokenonly");
        refreshTokenRepository.save(
                new RefreshToken(tokenOnly.getId(), "cascade-hash", LocalDateTime.now().plusDays(1)));
        userRepository.delete(tokenOnly);
        assertThat(refreshTokenRepository.findByTokenHash("cascade-hash")).isEmpty();
    }

    @Test
    void 가입하고_로그인해서_신고를_등록한다() throws Exception {

        mockMvc.perform(post("/auth/register")
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(Map.of(
                                "loginId", "mysqltest1",
                                "password", "Password123!",
                                "name", "테스터",
                                "email", "mysqltest1@example.com"
                        ))))
                .andExpect(status().isOk());

        String loginBody = mockMvc.perform(post("/auth/login")
                        .contentType("application/json")
                        .content(objectMapper.writeValueAsString(Map.of(
                                "loginId", "mysqltest1",
                                "password", "Password123!"
                        ))))
                .andExpect(status().isOk())
                .andExpect(cookie().exists("refreshToken"))
                .andReturn().getResponse().getContentAsString();

        String accessToken = objectMapper.readTree(loginBody).get("token").asText();

        mockMvc.perform(post("/reports")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType("application/json")
                        .content("""
                                {"title":"도로 파손","content":"도로가 파였습니다.","category":"도로파손",
                                 "imageUrl":"a.jpg","latitude":37.5,"longitude":127.0,"address":"서울",
                                 "department":"도로과","reason":"통행 위험","scoreLabel":"보통","priority":"보통"}
                                """))
                .andExpect(status().isCreated());

        assertThat(reportRepository.findByWriter("mysqltest1")).hasSize(1);
    }
}
