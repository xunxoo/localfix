package com.junsu.localfix.report;

import com.junsu.localfix.common.exception.InvalidFileAccessException;
import com.junsu.localfix.security.JwtUtil;
import com.junsu.localfix.storage.StorageService;
import org.springframework.context.annotation.Profile;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

// S3 presigned URL의 로컬 개발 환경 대응물. StorageService#presignedUrl(LocalStorageService)이
// 발급한 단명 토큰을 검증한 뒤에만 파일을 내려준다 — 이 경로 자체는 SecurityConfig에서 permitAll이지만
// 보안은 토큰 서명/만료 검증이 담당한다.
@RestController
@Profile("!prod")
public class LocalImageProxyController {

    private static final String IMAGE_ACCESS_ROLE = "IMAGE_ACCESS";

    private final StorageService storageService;
    private final JwtUtil jwtUtil;

    public LocalImageProxyController(StorageService storageService, JwtUtil jwtUtil) {
        this.storageService = storageService;
        this.jwtUtil = jwtUtil;
    }

    @GetMapping("/images/{fileName}/raw")
    public ResponseEntity<byte[]> raw(
            @PathVariable String fileName,
            @RequestParam String token
    ) {

        if (!jwtUtil.validateToken(token)
                || !fileName.equals(jwtUtil.getLoginId(token))
                || !IMAGE_ACCESS_ROLE.equals(jwtUtil.getRole(token))) {

            throw new InvalidFileAccessException("유효하지 않거나 만료된 이미지 접근 토큰입니다.");
        }

        byte[] content = storageService.read(fileName);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(determineContentType(fileName)))
                .body(content);
    }

    private String determineContentType(String fileName) {

        String lower = fileName.toLowerCase();

        if (lower.endsWith(".png")) {
            return "image/png";
        }

        if (lower.endsWith(".webp")) {
            return "image/webp";
        }

        return "image/jpeg";
    }
}
