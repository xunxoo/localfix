package com.junsu.localfix.statistics;

import com.junsu.localfix.report.SigunNameExtractor;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequiredArgsConstructor
public class StatisticsController {

    private final StatisticsService statisticsService;

    @GetMapping("/admin/statistics/region-report-counts")
    public ResponseEntity<Map<String, Long>> getRegionReportCounts(@RequestParam String province) {

        if (!SigunNameExtractor.knownProvinces().contains(province)) {
            return ResponseEntity.badRequest().build();
        }

        return ResponseEntity.ok(statisticsService.getRegionReportCounts(province));

    }

}
