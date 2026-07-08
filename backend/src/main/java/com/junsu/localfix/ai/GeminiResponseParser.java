package com.junsu.localfix.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.junsu.localfix.common.exception.AiAnalysisException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

// Gemini 응답에서 텍스트를 꺼내 마크다운 코드블록을 제거하고 목표 타입으로 역직렬화
@Slf4j
@Component
public class GeminiResponseParser {

    private final ObjectMapper objectMapper = new ObjectMapper();

    public <T> T parse(String rawResponse, Class<T> targetType) {

        try {

            String resultText = extractText(rawResponse);
            resultText = stripMarkdown(resultText);

            return objectMapper.readValue(resultText, targetType);

        } catch (Exception e) {
            log.error("Gemini 응답 파싱 실패", e);
            throw new AiAnalysisException("AI 응답을 해석하는 중 오류가 발생했습니다: " + e.getMessage());
        }

    }

    private String extractText(String rawResponse) throws Exception {

        JsonNode root = objectMapper.readTree(rawResponse);

        return root.path("candidates")
                .get(0)
                .path("content")
                .path("parts")
                .get(0)
                .path("text")
                .asText();

    }

    // 응답 텍스트에 마크다운 블록(```json ... ```)이 포함된 경우 순수 JSON만 추출
    private String stripMarkdown(String text) {

        String result = text;

        if (result.contains("```json")) {
            result = result.substring(result.indexOf("```json") + 7);
            result = result.substring(0, result.lastIndexOf("```"));
        } else if (result.contains("```")) {
            result = result.substring(result.indexOf("```") + 3);
            result = result.substring(0, result.lastIndexOf("```"));
        }

        return result.trim();
    }
}
