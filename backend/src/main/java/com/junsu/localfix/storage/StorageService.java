package com.junsu.localfix.storage;

import com.junsu.localfix.common.exception.InvalidFileAccessException;

// 이미지 파일 저장소 추상화: 로컬 개발은 LocalStorageService, 배포 환경은 S3StorageService
public interface StorageService {

    void save(String fileName, byte[] content, String contentType);

    byte[] read(String fileName);

    // <img> 태그가 인증 헤더 없이도 접근할 수 있는 단명 URL 발급
    // (S3: 실제 presigned URL 10분 / 로컬: 서명된 단명 토큰이 실린 프록시 URL)
    String presignedUrl(String fileName);

    // 요청으로 들어온 파일명이 저장소 키 규칙을 벗어나지 않는지 검증 (path traversal 등 차단)
    static void validateFileName(String fileName) {

        if (fileName == null
                || fileName.isBlank()
                || fileName.contains("/")
                || fileName.contains("\\")
                || fileName.contains("..")) {

            throw new InvalidFileAccessException("잘못된 파일명입니다: " + fileName);
        }
    }
}
