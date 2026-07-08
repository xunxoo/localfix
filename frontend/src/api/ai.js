import { apiClient } from "./client";

export function analyzeImage(payload) {
    return apiClient.post("/ai/analyze", payload);
}
