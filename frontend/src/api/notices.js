import { apiClient } from "./client";

export function getNotices() {
    return apiClient.get("/notices");
}

export function getPopupNotice() {
    return apiClient.get("/notices/popup");
}

export function getNotice(id) {
    return apiClient.get(`/notices/${id}`);
}

export function createNotice(payload) {
    return apiClient.post("/notices", payload);
}

export function updateNotice(id, payload) {
    return apiClient.put(`/notices/${id}`, payload);
}

export function deleteNotice(id) {
    return apiClient.delete(`/notices/${id}`);
}
