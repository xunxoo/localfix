package com.junsu.localfix.ai;

import com.junsu.localfix.storage.StorageService;
import org.springframework.stereotype.Component;

import java.util.Base64;
import java.util.Map;

// 업로드된 신고 이미지를 Base64로 인코딩 (Gemini inlineData 규격)
@Component
public class ImageEncoder {

    private final StorageService storageService;

    public ImageEncoder(StorageService storageService) {
        this.storageService = storageService;
    }

    public Map<String, String> encode(String imageUrl) {

        byte[] fileContent = storageService.read(imageUrl);
        String base64Image = Base64.getEncoder().encodeToString(fileContent);

        return Map.of(
                "mimeType", determineMimeType(imageUrl),
                "data", base64Image
        );
    }

    private String determineMimeType(String imageUrl) {

        String lower = imageUrl.toLowerCase();

        if (lower.endsWith(".png")) {
            return "image/png";
        }

        if (lower.endsWith(".webp")) {
            return "image/webp";
        }

        return "image/jpeg";

    }
}
