package com.junsu.localfix.notice;

import com.junsu.localfix.common.exception.NoticeNotFoundException;
import com.junsu.localfix.notice.dto.NoticeCreateRequest;
import com.junsu.localfix.notice.dto.NoticeUpdateRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class NoticeService {

    private final NoticeRepository noticeRepository;

    // ==========================
    // 공지 목록
    // ==========================
    @Transactional(readOnly = true)
    public List<Notice> getNotices() {

        return noticeRepository.findAllByOrderByCreatedAtDesc();

    }

    // ==========================
    // 공지 상세
    // ==========================
    @Transactional(readOnly = true)
    public Notice getNotice(Long id) {

        return noticeRepository.findById(id)
                .orElseThrow(() ->
                        new NoticeNotFoundException("공지를 찾을 수 없습니다."));

    }

    // ==========================
    // 메인 팝업 공지
    // ==========================
    @Transactional(readOnly = true)
    public Notice getPopupNotice() {

        return noticeRepository
                .findFirstByPopupTrueOrderByCreatedAtDesc()
                .orElse(null);

    }

    // ==========================
    // 공지 작성
    // ==========================
    public Notice createNotice(
            NoticeCreateRequest request,
            String writer
    ) {

        Notice notice = new Notice(
                request.getTitle(),
                request.getContent(),
                writer,
                request.isPinned(),
                request.isPopup()
        );

        return noticeRepository.save(notice);

    }

    // ==========================
    // 공지 수정
    // ==========================
    public Notice updateNotice(
            Long id,
            NoticeUpdateRequest request
    ) {

        Notice notice = getNotice(id);

        notice.update(
                request.getTitle(),
                request.getContent(),
                request.isPinned(),
                request.isPopup()
        );

        return notice;

    }

    // ==========================
    // 공지 삭제
    // ==========================
    public void deleteNotice(Long id) {

        noticeRepository.deleteById(id);

    }

}