package com.junsu.localfix.inquiry;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Inquiry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 문의 제목
    private String title;

    // 문의 내용
    @Column(columnDefinition = "TEXT")
    private String content;

    // 문의 카테고리
    private String category;

    // 작성자(loginId)
    @Column(nullable = false)
    private String writer;

    // 상태
    // 대기 / 답변완료
    private String status;

    // 관리자 답변
    @Column(columnDefinition = "TEXT")
    private String answer;

    // 작성일
    private LocalDateTime createdAt;

    // 답변일
    private LocalDateTime answeredAt;

    @PrePersist
    public void created() {

        createdAt = LocalDateTime.now();

        if (status == null) {
            status = "대기";
        }

    }

    // ==========================
    // 문의 수정
    // ==========================
    public void update(

            String title,

            String content,

            String category

    ) {

        this.title = title;
        this.content = content;
        this.category = category;

    }

    // ==========================
    // 관리자 답변
    // ==========================
    public void answer(String answer) {

        this.answer = answer;
        this.status = "답변완료";
        this.answeredAt = LocalDateTime.now();

    }

}