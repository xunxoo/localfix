import { apiClient } from "./client";

export function getReports() {
    return apiClient.get("/reports");
}

export function getMyReports() {
    return apiClient.get("/reports/my");
}

export function getReport(id) {
    return apiClient.get(`/reports/${id}`);
}

export function createReport(payload) {
    return apiClient.post("/reports", payload);
}

export function updateReport(id, payload) {
    return apiClient.put(`/reports/${id}`, payload);
}

export function updateReportStatus(id, status) {
    return apiClient.patch(`/reports/${id}/status?status=${encodeURIComponent(status)}`);
}

export function deleteReport(id) {
    return apiClient.delete(`/reports/${id}`);
}

export function checkDuplicateReport(payload) {
    return apiClient.post("/reports/check-duplicate", payload);
}
