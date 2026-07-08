package com.junsu.localfix.ai;

import com.junsu.localfix.ai.dto.AiDuplicateResult;
import com.junsu.localfix.ai.dto.AiResult;
import com.junsu.localfix.report.Report;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class GeminiService {

    private final GeminiClient geminiClient;
    private final GeminiResponseParser responseParser;
    private final ImageEncoder imageEncoder;

    public GeminiService(
            GeminiClient geminiClient,
            GeminiResponseParser responseParser,
            ImageEncoder imageEncoder
    ) {
        this.geminiClient = geminiClient;
        this.responseParser = responseParser;
        this.imageEncoder = imageEncoder;
    }

    // 이미지 분석 후 신고서 자동 작성
    public AiResult analyzeImage(
            String imageUrl,
            Double latitude,
            Double longitude,
            String address
    ) {

        Map<String, String> inlineData = imageEncoder.encode(imageUrl);

        List<Map<String, Object>> parts = List.of(
                Map.of("text", PromptTemplate.analyzePrompt(address)),
                Map.of("inlineData", inlineData)
        );

        String rawResponse = geminiClient.generateContent(buildRequestBody(parts));

        return responseParser.parse(rawResponse, AiResult.class);
    }

    // 반경 100m 이내 후보군과의 AI 다중 이미지 및 텍스트 멀티모달 중복 판별
    public AiDuplicateResult checkDuplicateWithAi(
            String newImageUrl, String newCategory, String newTitle, String newContent, List<Report> candidates
    ) {

        try {

            List<Map<String, Object>> parts = new ArrayList<>();

            parts.add(Map.of("text", PromptTemplate.duplicateCheckPrompt()));

            parts.add(Map.of(
                    "text",
                    "\n=== [새 신고 데이터] ===\n<<<DATA_START>>>\n카테고리: " + newCategory
                            + "\n제목: " + newTitle + "\n내용: " + newContent + "\n<<<DATA_END>>>"
            ));
            addImagePart(parts, newImageUrl, "새 신고");

            for (Report candidate : candidates) {

                String candidateText = String.format(
                        "\n=== [기존 신고 후보 ID: %d] ===\n<<<DATA_START>>>\n카테고리: %s\n제목: %s\n내용: %s\n위치: 위도(%f), 경도(%f), 주소(%s)\n<<<DATA_END>>>",
                        candidate.getId(), candidate.getCategory(), candidate.getTitle(), candidate.getContent(),
                        candidate.getLatitude(), candidate.getLongitude(), candidate.getAddress()
                );
                parts.add(Map.of("text", candidateText));
                addImagePart(parts, candidate.getImageUrl(), "기존 후보 ID " + candidate.getId());

            }

            String rawResponse = geminiClient.generateContent(buildRequestBody(parts));

            return responseParser.parse(rawResponse, AiDuplicateResult.class);

        } catch (Exception e) {

            // API 실패 시 조용히 실패시키지 않고 warn 로깅 + aiCheckSkipped 플래그로 명시
            log.warn("AI 중복 분석에 실패해 기본값(중복 아님)으로 처리합니다.", e);

            AiDuplicateResult fallback = new AiDuplicateResult();
            fallback.setDuplicate(false);
            fallback.setReason("AI 중복 분석 서버 연결 통신 예외 발생으로 기본 검증 통과 처리되었습니다.");
            fallback.setAiCheckSkipped(true);
            return fallback;

        }
    }

    // 이미지 인코딩 실패는 해당 항목만 건너뛰고 나머지 비교는 계속 진행
    private void addImagePart(List<Map<String, Object>> parts, String imageUrl, String label) {

        try {
            parts.add(Map.of("inlineData", imageEncoder.encode(imageUrl)));
        } catch (Exception e) {
            log.warn("{} 이미지 인코딩 실패: {}", label, e.getMessage());
        }

    }

    private Map<String, Object> buildRequestBody(List<Map<String, Object>> parts) {

        Map<String, Object> contentMap = Map.of("parts", parts);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(contentMap));
        requestBody.put("generationConfig", Map.of("responseMimeType", "application/json"));

        return requestBody;
    }
}
