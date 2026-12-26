package com.junsu.localfix.ai;

import com.junsu.localfix.common.exception.AiAnalysisException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;

// Gemini generateContent API 호출 전담 (HTTP 통신만 담당)
@Slf4j
@Component
public class GeminiClient {

    private static final Duration TIMEOUT = Duration.ofSeconds(30);

    private final WebClient geminiWebClient;

    @Value("${gemini.api-key}")
    private String apiKey;

    @Value("${gemini.base-url}")
    private String baseUrl;

    @Value("${gemini.model}")
    private String model;

    public GeminiClient(WebClient geminiWebClient) {
        this.geminiWebClient = geminiWebClient;
    }

    public String generateContent(Map<String, Object> requestBody) {

        Instant start = Instant.now();

        // 진단용 로그: 실제로 Gemini에 호출이 나가는지, 어떤 모델/엔드포인트로 나가는지 확인용
        log.info(
                "[Gemini 호출 시작] model={}, baseUrl={}, apiKeyLength={}",
                model, baseUrl, apiKey == null ? 0 : apiKey.length()
        );

        try {

            String response = geminiWebClient.post()
                    .uri(uriBuilder -> uriBuilder
                            .path("/models/{model}:generateContent")
                            .build(model))
                    .header("x-goog-api-key", apiKey)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .timeout(TIMEOUT)
                    .block();

            log.info(
                    "[Gemini 호출 성공] 소요시간={}ms, 응답 앞부분={}",
                    Duration.between(start, Instant.now()).toMillis(),
                    truncate(response, 300)
            );

            return response;

        } catch (Exception e) {

            log.error(
                    "[Gemini 호출 실패] 소요시간={}ms, 원인={}",
                    Duration.between(start, Instant.now()).toMillis(),
                    e.toString(),
                    e
            );

            // 자세한 원인은 위 기록에만 남긴다
            throw new AiAnalysisException();
        }

    }

    private String truncate(String text, int maxLength) {

        if (text == null) {
            return null;
        }

        return text.length() <= maxLength ? text : text.substring(0, maxLength) + "...(생략)";

    }
}
