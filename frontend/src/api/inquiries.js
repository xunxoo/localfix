import { apiClient } from "./client";

export function getInquiries() {
    return apiClient.get("/inquiries");
}

export function getMyInquiries() {
    return apiClient.get("/inquiries/my");
}

export function getInquiry(id) {
    return apiClient.get(`/inquiries/${id}`);
}

export function createInquiry(payload) {
    return apiClient.post("/inquiries", payload);
}

export function updateInquiry(id, payload) {
    return apiClient.put(`/inquiries/${id}`, payload);
}

export function deleteInquiry(id) {
    return apiClient.delete(`/inquiries/${id}`);
}

export function answerInquiry(id, answer) {
    return apiClient.patch(`/inquiries/${id}/answer?answer=${encodeURIComponent(answer)}`);
}
