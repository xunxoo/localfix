-- 없는 회원의 토큰은 어차피 쓸 수 없으므로 지우고 외래 키를 건다.
-- 신고, 문의, 공지는 지우지 않는다. 글쓴이가 비었거나 없는 회원이면 여기서 멈추니 먼저 데이터를 고쳐야 한다.
DELETE FROM refresh_tokens WHERE user_id NOT IN (SELECT id FROM users);

ALTER TABLE refresh_tokens
    ADD CONSTRAINT fk_refresh_tokens_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE;

ALTER TABLE reports
    MODIFY writer varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
    ADD CONSTRAINT fk_reports_writer
        FOREIGN KEY (writer) REFERENCES users (login_id) ON DELETE RESTRICT;

ALTER TABLE inquiry
    MODIFY writer varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
    ADD CONSTRAINT fk_inquiry_writer
        FOREIGN KEY (writer) REFERENCES users (login_id) ON DELETE RESTRICT;

ALTER TABLE notice
    ADD CONSTRAINT fk_notice_writer
        FOREIGN KEY (writer) REFERENCES users (login_id) ON DELETE RESTRICT;
