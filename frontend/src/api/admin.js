import { apiClient } from "./client";

export function getRegionReportCounts(province) {
    return apiClient.get(`/admin/statistics/region-report-counts?province=${encodeURIComponent(province)}`);
}
