package com.junsu.localfix.report;

import com.junsu.localfix.storage.StorageService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import javax.imageio.ImageReadParam;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@RestController
public class ImageController {

    private static final List<String> ALLOWED_EXTENSIONS =
            List.of("jpg", "jpeg", "png", "webp");

    private static final List<String> ALLOWED_CONTENT_TYPES =
            List.of("image/jpeg", "image/png", "image/webp");

    // 배포 서버의 힙(약 350MB)에서 디코딩하고 돌려도 넘치지 않는 크기
    private static final double MAX_PIXELS = 24_000_000;

    private final StorageService storageService;

    public ImageController(StorageService storageService) {
        this.storageService = storageService;
    }

    @PostMapping("/upload")
    public String upload(
            @RequestParam("file") MultipartFile file
    ) throws IOException {

        String extension = extractExtension(file.getOriginalFilename());

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "허용되지 않는 파일 확장자입니다: " + extension
            );
        }

        String contentType = file.getContentType();

        if (contentType == null
                || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase(Locale.ROOT))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "허용되지 않는 파일 형식입니다: " + contentType
            );
        }

        byte[] bytes = file.getBytes();
        String fileName = UUID.randomUUID() + "." + extension;

        if ("webp".equals(extension)) {
            // ImageIO는 webp 디코딩/인코딩을 기본 지원하지 않으므로 재인코딩 대신
            // 매직 바이트(RIFF....WEBP)만 검증 후 원본을 그대로 저장한다.
            // 이 경로는 EXIF(GPS) 제거가 적용되지 않으나, webp GPS EXIF 노출 위험은
            // jpg/png 대비 낮은 우선순위로 판단해 별도 인코딩 의존성을 추가하지 않았다.
            if (!isValidWebp(bytes)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "손상되었거나 위장된 이미지 파일입니다."
                );
            }
            storageService.save(fileName, bytes, contentType);
            return fileName;
        }

        // 매직 바이트 검증 + 서버 측 재인코딩: Content-Type은 클라이언트가 조작 가능하므로
        // 실제 디코딩 가능 여부로 위장 파일(polyglot)을 걸러내고, 재인코딩 과정에서
        // EXIF 메타데이터(GPS 좌표 등)를 자동으로 제거한다.
        BufferedImage image = decode(bytes);

        if (image == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "손상되었거나 위장된 이미지 파일입니다."
            );
        }

        image = JpegOrientation.apply(image, JpegOrientation.read(bytes));

        String formatName = "png".equals(extension) ? "png" : "jpg";

        ByteArrayOutputStream reencoded = new ByteArrayOutputStream();

        if (!ImageIO.write(image, formatName, reencoded)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "이미지 파일을 저장할 수 없습니다."
            );
        }

        storageService.save(fileName, reencoded.toByteArray(), contentType);

        return fileName;
    }

    // 이미지 조회용 단명 접근 URL 발급 (S3: presigned URL / 로컬: 서명된 토큰 프록시 URL)
    // <img> 태그가 Authorization 헤더를 못 보내는 문제를 우회하면서도 인증 없는 전체 공개는 막는다.
    @GetMapping("/images/{fileName}/url")
    public Map<String, String> imageUrl(
            @PathVariable String fileName
    ) {
        return Map.of("url", storageService.presignedUrl(fileName));
    }

    // ImageIO.read와 같되, 아주 큰 사진은 픽셀을 건너뛰며 줄여 읽는다. 읽을 수 없는 파일이면 null
    private BufferedImage decode(byte[] bytes) throws IOException {

        try (ImageInputStream input = ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {

            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);

            if (!readers.hasNext()) {
                return null;
            }

            ImageReader reader = readers.next();

            try {

                reader.setInput(input, true, true);

                int step = (int) Math.ceil(Math.sqrt((double) reader.getWidth(0) * reader.getHeight(0) / MAX_PIXELS));
                ImageReadParam param = reader.getDefaultReadParam();
                param.setSourceSubsampling(step, step, 0, 0);

                return reader.read(0, param);

            } finally {
                reader.dispose();
            }
        }
    }

    private boolean isValidWebp(byte[] bytes) {

        if (bytes.length < 12) {
            return false;
        }

        String riff = new String(bytes, 0, 4, StandardCharsets.US_ASCII);
        String webp = new String(bytes, 8, 4, StandardCharsets.US_ASCII);

        return "RIFF".equals(riff) && "WEBP".equals(webp);
    }

    private String extractExtension(String originalFilename) {

        if (originalFilename == null || !originalFilename.contains(".")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "파일 확장자를 확인할 수 없습니다."
            );
        }

        return originalFilename
                .substring(originalFilename.lastIndexOf('.') + 1)
                .toLowerCase(Locale.ROOT);
    }
}
