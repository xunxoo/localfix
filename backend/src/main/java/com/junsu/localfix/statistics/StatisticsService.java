package com.junsu.localfix.statistics;

import com.junsu.localfix.report.ReportRepository;
import com.junsu.localfix.report.SigunNameExtractor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class StatisticsService {

    private static final int MAX_SAMPLE_ADDRESSES = 3;

    private final ReportRepository reportRepository;

    // 요청받은 도(province)의 시군구별 신고 건수 집계 (BlindspotMap용).
    // 신고가 0건인 시군구도 Map에서 빠지지 않도록 미리 0으로 채워둔다.
    public Map<String, Long> getRegionReportCounts(String province) {

        Map<String, Long> counts = new LinkedHashMap<>();
        SigunNameExtractor.sigunNamesOf(province).forEach(name -> counts.put(name, 0L));

        Map<String, Long> failureCounts = new LinkedHashMap<>();
        Map<String, List<String>> failureSamples = new LinkedHashMap<>();

        for (String address : reportRepository.findAllAddresses()) {

            SigunNameExtractor.Result result = SigunNameExtractor.extract(address, province);

            if (result.isSuccess()) {
                counts.merge(result.sigun(), 1L, Long::sum);
                continue;
            }

            // 다른 도의 주소는 실패 사유로 로그를 남길 대상이 아님 — 요청받은
            // province 하나만 집계하는 이상 대부분의 주소는 "대상 지역 아님"이 정상.
            if ("대상 지역 아님".equals(result.failureReason())) {
                continue;
            }

            String reason = result.failureReason();

            failureCounts.merge(reason, 1L, Long::sum);

            failureSamples
                    .computeIfAbsent(reason, k -> new ArrayList<>())
                    .add(address);

        }

        logSkippedAddresses(failureCounts, failureSamples);

        return counts;

    }

    private void logSkippedAddresses(
            Map<String, Long> failureCounts,
            Map<String, List<String>> failureSamples
    ) {

        if (failureCounts.isEmpty()) {
            return;
        }

        String summary = failureCounts.entrySet().stream()
                .map(e -> e.getKey() + " " + e.getValue() + "건")
                .collect(Collectors.joining(", "));

        log.warn("[지역 집계] 제외된 신고 - {}", summary);

        failureSamples.forEach((reason, samples) -> {

            String sampleText = samples.stream()
                    .limit(MAX_SAMPLE_ADDRESSES)
                    .map(a -> a == null ? "null" : "\"" + a + "\"")
                    .collect(Collectors.joining(", "));

            log.warn("[지역 집계]   [{}] 예시: {}", reason, sampleText);

        });

    }

}
