package com.junsu.localfix.report;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Slf4j
@Service
public class AddressService {

    @Value("${kakao.rest-api-key}")
    private String restApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public String getAddress(Double lat, Double lng) {

        try {

            String url =
                    "https://dapi.kakao.com/v2/local/geo/coord2address.json"
                            + "?x=" + lng
                            + "&y=" + lat;

            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "KakaoAK " + restApiKey);

            HttpEntity<String> entity =
                    new HttpEntity<>(headers);

            ResponseEntity<String> response =
                    restTemplate.exchange(
                            url,
                            HttpMethod.GET,
                            entity,
                            String.class
                    );

            JsonNode root =
                    objectMapper.readTree(response.getBody());

            JsonNode documents =
                    root.path("documents");
            if (documents.isArray() && documents.size() > 0) {

                JsonNode address =
                        documents.get(0).path("address");

                if (!address.isMissingNode()) {

                    return address
                            .path("address_name")
                            .asText();

                }

                JsonNode roadAddress =
                        documents.get(0).path("road_address");

                if (!roadAddress.isMissingNode()) {

                    return roadAddress
                            .path("address_name")
                            .asText();

                }

            }

            return "주소를 찾을 수 없습니다.";

        }
        catch (Exception e) {

            log.error("카카오 주소 조회 실패 (lat={}, lng={})", lat, lng, e);

            return "주소 조회 실패";

        }

    }

}