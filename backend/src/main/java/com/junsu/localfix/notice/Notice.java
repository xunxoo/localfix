package com.junsu.localfix.notice;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Getter
@NoArgsConstructor
@Table(name = "notice")
public class Notice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 제목
    @Column(nullable = false, length = 100)
    private String title;

    // 내용
    @Column(nullable = false, length = 5000)
    private String content;

    // 작성자
    @Column(nullable = false)
    private String writer;

    // 상단 고정 여부
    private boolean pinned;

    // 메인 팝업 여부
    private boolean popup;

    // 작성일
    @CreationTimestamp
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm")
    private LocalDateTime createdAt;

    public Notice(
            String title,
            String content,
            String writer,
            boolean pinned,
            boolean popup
    ) {
        this.title = title;
        this.content = content;
        this.writer = writer;
        this.pinned = pinned;
        this.popup = popup;
    }

    // 수정
    public void update(
            String title,
            String content,
            boolean pinned,
            boolean popup
    ) {
        this.title = title;
        this.content = content;
        this.pinned = pinned;
        this.popup = popup;
    }
}