package com.junsu.localfix.report;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Getter
@NoArgsConstructor
@Table(name = "reports")
public class Report {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // AI가 생성한 제목
    private String title;

    // AI가 생성한 내용
    @Column(length = 3000)
    private String content;

    // AI가 분류한 카테고리
    @Enumerated(EnumType.STRING)
    private ReportCategory category;

    // 업로드 이미지
    private String imageUrl;

    // 위험도 등급
    @Enumerated(EnumType.STRING)
    private ScoreLabel scoreLabel;

    // 우선순위
    @Enumerated(EnumType.STRING)
    private Priority priority;

    // 담당 부서
    private String department;

    // AI 판단 이유
    @Column(length = 1000)
    private String reason;

    // 위치
    private Double latitude;

    private Double longitude;

    private String address;

    // 신고 상태
    @Enumerated(EnumType.STRING)
    private ReportStatus status;

    // 작성자
    @Column(nullable = false)
    private String writer;

    @CreationTimestamp
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm")
    private LocalDateTime createdAt;

    public Report(
            String title,
            String content,
            ReportCategory category,
            String imageUrl,
            ScoreLabel scoreLabel,
            Priority priority,
            String department,
            String reason,
            String writer
    ) {

        this.title = title;
        this.content = content;
        this.category = category;
        this.imageUrl = imageUrl;
        this.scoreLabel = scoreLabel;
        this.priority = priority;
        this.department = department;
        this.reason = reason;

        this.status = ReportStatus.접수;
        this.writer = writer;
    }

    // 상태 변경
    public void changeStatus(ReportStatus status) {
        this.status = status;
    }

    // 위치 변경
    public void setLocation(
            Double latitude,
            Double longitude,
            String address
    ) {

        this.latitude = latitude;
        this.longitude = longitude;
        this.address = address;

    }

    // 신고 수정
    public void update(

            String title,

            String content,

            ReportCategory category,

            String imageUrl,

            ScoreLabel scoreLabel,

            Priority priority,

            String department,

            String reason

    ) {

        this.title = title;
        this.content = content;
        this.category = category;
        this.imageUrl = imageUrl;
        this.scoreLabel = scoreLabel;
        this.priority = priority;
        this.department = department;
        this.reason = reason;

    }

}
