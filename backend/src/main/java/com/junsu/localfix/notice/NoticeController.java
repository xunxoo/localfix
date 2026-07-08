package com.junsu.localfix.notice;

import com.junsu.localfix.common.dto.IdResponse;
import com.junsu.localfix.notice.dto.NoticeCreateRequest;
import com.junsu.localfix.notice.dto.NoticeResponse;
import com.junsu.localfix.notice.dto.NoticeUpdateRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/notices")
public class NoticeController {

    private final NoticeService noticeService;

    // ==========================
    // 공지 목록
    // ==========================
    @GetMapping
    public List<NoticeResponse> getNotices() {

        return noticeService.getNotices()
                .stream()
                .map(NoticeResponse::from)
                .toList();

    }

    // ==========================
    // 공지 상세
    // ==========================
    @GetMapping("/{id}")
    public NoticeResponse getNotice(
            @PathVariable Long id
    ) {

        return NoticeResponse.from(noticeService.getNotice(id));

    }

    // ==========================
    // 메인 팝업 공지
    // ==========================
    @GetMapping("/popup")
    public ResponseEntity<NoticeResponse> getPopupNotice() {

        Notice notice = noticeService.getPopupNotice();

        if (notice == null) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(NoticeResponse.from(notice));

    }

    // ==========================
    // 공지 작성 (JWT)
    // ==========================
    @PostMapping
    public ResponseEntity<IdResponse> createNotice(

            @Valid @RequestBody NoticeCreateRequest request,

            Authentication authentication

    ) {

        String loginId = authentication.getName();

        Notice notice = noticeService.createNotice(
                request,
                loginId
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(new IdResponse(notice.getId()));

    }

    // ==========================
    // 공지 수정
    // ==========================
    @PutMapping("/{id}")
    public ResponseEntity<Void> updateNotice(

            @PathVariable Long id,

            @Valid @RequestBody NoticeUpdateRequest request

    ) {

        noticeService.updateNotice(
                id,
                request
        );

        return ResponseEntity.noContent().build();

    }

    // ==========================
    // 공지 삭제
    // ==========================
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNotice(

            @PathVariable Long id

    ) {

        noticeService.deleteNotice(id);

        return ResponseEntity.noContent().build();

    }

}
