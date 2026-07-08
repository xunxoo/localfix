package com.junsu.localfix.report;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

// Report.address("충청북도 청주시 상당구 ..." 또는 "충북 괴산군 칠성면 ...")에서
// 시군구 이름만 뽑아낸다. 카카오 지오코더 주소는 "청주시"가 항상 독립된 토큰으로
// 먼저 나오고 구 이름이 그 뒤에 별도 토큰으로 붙기 때문에, 도 이름 다음 토큰만
// 취하면 상당구/서원구/흥덕구/청원구가 전부 자동으로 "청주시"로 정규화된다.
//
// 전국 17개 시도 + 각 도의 시군구 목록/도 이름 별칭은 resources/region/provinces.json에서
// 읽어온다(프런트엔드 사각지대 분석 지도가 쓰는 시군구 경계 데이터와 같은 출처로 생성).
@Slf4j
public final class SigunNameExtractor {

    private record RegionDefinition(String province, List<String> aliases, List<String> sigunNames) {
    }

    // alias(도 이름의 정식/축약형 어느 쪽이 주소에 와도) -> 정식 도 이름
    private static final Map<String, String> ALIAS_TO_PROVINCE;

    // 정식 도 이름 -> 그 도의 시군구 이름 목록 (KNOWN_SIGUN_NAMES의 전국 버전)
    private static final Map<String, List<String>> PROVINCE_TO_SIGUN_NAMES;

    static {

        ObjectMapper mapper = new ObjectMapper();

        try (InputStream in = SigunNameExtractor.class.getResourceAsStream("/region/provinces.json")) {

            List<RegionDefinition> regions = mapper.readValue(in, mapper.getTypeFactory()
                    .constructCollectionType(List.class, RegionDefinition.class));

            ALIAS_TO_PROVINCE = regions.stream()
                    .flatMap(r -> r.aliases().stream().map(alias -> Map.entry(alias, r.province())))
                    .collect(Collectors.toUnmodifiableMap(Map.Entry::getKey, Map.Entry::getValue));

            PROVINCE_TO_SIGUN_NAMES = regions.stream()
                    .collect(Collectors.toUnmodifiableMap(RegionDefinition::province, RegionDefinition::sigunNames));

        } catch (IOException e) {
            throw new IllegalStateException("region/provinces.json 로드 실패", e);
        }

    }

    private SigunNameExtractor() {
    }

    // 컨트롤러에서 province 파라미터 유효성 검사 등에 사용할 정식 도 이름 전체 목록
    public static List<String> knownProvinces() {
        return List.copyOf(PROVINCE_TO_SIGUN_NAMES.keySet());
    }

    // province(정식 이름)에 속한 시군구 이름 목록. 알 수 없는 도면 빈 목록.
    public static List<String> sigunNamesOf(String province) {
        return PROVINCE_TO_SIGUN_NAMES.getOrDefault(province, List.of());
    }

    public record Result(String sigun, String failureReason) {

        public boolean isSuccess() {
            return sigun != null;
        }

        static Result success(String sigun) {
            return new Result(sigun, null);
        }

        static Result failure(String reason) {
            return new Result(null, reason);
        }

    }

    // province: 집계 대상 도의 정식 이름 (예: "충청북도") — StatisticsService가
    // 요청받은 province 파라미터를 그대로 넘겨준다.
    public static Result extract(String address, String province) {

        if (address == null || address.isBlank()) {
            return Result.failure("주소 없음");
        }

        String[] tokens = address.trim().split("\\s+");

        String tokenProvince = ALIAS_TO_PROVINCE.get(tokens[0]);

        if (tokenProvince == null || !tokenProvince.equals(province)) {
            return Result.failure("대상 지역 아님");
        }

        List<String> sigunNames = sigunNamesOf(province);

        // 세종특별자치시처럼 도 자체가 유일한 시군구 단위인 경우, 주소에는 그
        // 시군구 이름이 별도 토큰으로 나오지 않고 바로 읍면동이 온다
        // (예: "세종특별자치시 나성동 ..."). 이때는 토큰을 더 볼 필요 없이
        // 도가 일치한 시점에 바로 그 유일한 시군구로 확정한다.
        if (sigunNames.size() == 1) {
            return Result.success(sigunNames.get(0));
        }

        if (tokens.length < 2) {
            return Result.failure("형식 이상(시군구 없음)");
        }

        String sigun = tokens[1];

        if (!sigunNames.contains(sigun)) {
            return Result.failure("알 수 없는 시군구(" + sigun + ")");
        }

        return Result.success(sigun);

    }

}
