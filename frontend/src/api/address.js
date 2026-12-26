import { apiClient } from "./client";

export function getAddress(lat, lng) {
    return apiClient.get(`/address?lat=${lat}&lng=${lng}`);
}
