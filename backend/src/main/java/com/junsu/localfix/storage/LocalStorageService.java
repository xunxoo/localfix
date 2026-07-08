package com.junsu.localfix.storage;

import com.junsu.localfix.common.exception.ImageFileNotFoundException;
import com.junsu.localfix.security.JwtUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;

// 로컬 개발용 파일시스템 저장소. prod 프로필에서는 S3StorageService가 대신 사용된다.
@Service
@Profile("!prod")
public class LocalStorageService implements StorageService {

    // 로컬은 실제 presigned URL이 없으므로, S3와 동일한 역할(단명 접근)을 하는
    // 자체 서명 토큰을 발급해 /images/{fileName}/raw로 우회 접근시킨다.
    private static final Duration ACCESS_TOKEN_TTL = Duration.ofMinutes(10);
    private static final String IMAGE_ACCESS_ROLE = "IMAGE_ACCESS";

    private final JwtUtil jwtUtil;

    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    public LocalStorageService(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    public void save(String fileName, byte[] content, String contentType) {

        StorageService.validateFileName(fileName);

        File dir = new File(uploadDir).getAbsoluteFile();

        if (!dir.exists()) {
            dir.mkdirs();
        }

        try {
            Files.write(new File(dir, fileName).toPath(), content);
        } catch (IOException e) {
            throw new ImageFileNotFoundException("이미지 파일을 저장할 수 없습니다: " + e.getMessage());
        }
    }

    @Override
    public byte[] read(String fileName) {

        File file = resolveFile(fileName);

        if (!file.exists()) {
            throw new ImageFileNotFoundException("지정한 이미지 파일을 찾을 수 없습니다: " + file.getAbsolutePath());
        }

        try {
            return Files.readAllBytes(file.toPath());
        } catch (IOException e) {
            throw new ImageFileNotFoundException("이미지 파일을 읽는 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    @Override
    public String presignedUrl(String fileName) {

        StorageService.validateFileName(fileName);

        String token = jwtUtil.generateToken(fileName, IMAGE_ACCESS_ROLE, ACCESS_TOKEN_TTL.toMillis());

        return ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/images/" + fileName + "/raw")
                .queryParam("token", token)
                .toUriString();
    }

    private File resolveFile(String fileName) {

        StorageService.validateFileName(fileName);

        Path uploadPath = Path.of(uploadDir).toAbsolutePath().normalize();
        Path resolved = uploadPath.resolve(fileName).normalize();

        if (!resolved.startsWith(uploadPath)) {
            throw new com.junsu.localfix.common.exception.InvalidFileAccessException(
                    "허용되지 않는 파일 경로입니다: " + fileName
            );
        }

        return resolved.toFile();
    }
}
