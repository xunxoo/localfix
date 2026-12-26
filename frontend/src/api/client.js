const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8081";

// access token은 새로고침 시 사라지는 메모리 상태로만 보관한다 (XSS 시 탈취 범위 축소).
// 새로고침 복원은 AuthContext가 마운트 시 /auth/refresh를 호출해서 처리한다.
let accessToken = null;
let refreshPromise = null;
let forcedLogoutListener = null;

export function apiUrl(path) {
    return `${API_BASE_URL}${path}`;
}

export function setAccessToken(token) {
    accessToken = token;
}

export function onForcedLogout(listener) {
    forcedLogoutListener = listener;
}

export function clearSession() {
    accessToken = null;
    localStorage.removeItem("loginId");
    localStorage.removeItem("name");
    localStorage.removeItem("email");
    localStorage.removeItem("role");
}

function forceLogout() {
    clearSession();
    forcedLogoutListener?.();
    window.location.href = "/login";
}

// 동시에 여러 요청이 401을 맞아도, 혹은 AuthContext의 마운트 복원과 겹쳐도
// refresh는 한 번만 실행되도록 single-flight로 공유한다 (React StrictMode의
// effect 이중 호출 시 같은 refresh token으로 두 번 rotation을 시도해 레이스가
// 나는 문제를 방지)
export function refreshAccessToken() {

    if (!refreshPromise) {

        refreshPromise = fetch(apiUrl("/auth/refresh"), {
            method: "POST",
            credentials: "include"
        })
            .then(async (response) => {

                if (!response.ok) {
                    return null;
                }

                const data = await response.json();
                setAccessToken(data.token);

                return data.token;
            })
            .catch(() => null)
            .finally(() => {
                refreshPromise = null;
            });
    }

    return refreshPromise;
}

async function request(path, { method = "GET", body, headers = {} } = {}, isRetryAfterRefresh = false) {

    const isFormData = body instanceof FormData;

    const finalHeaders = {
        ...(body !== undefined && !isFormData ? { "Content-Type": "application/json" } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...headers
    };

    const response = await fetch(apiUrl(path), {
        method,
        headers: finalHeaders,
        credentials: "include",
        body: body === undefined
            ? undefined
            : (isFormData ? body : JSON.stringify(body))
    });

    // 로그인/회원가입/refresh 자체의 401(아이디 없음, 비밀번호 틀림 등)은 세션 만료가 아니므로 그대로 반환
    if (response.status === 401 && !path.startsWith("/auth/")) {

        if (isRetryAfterRefresh) {
            forceLogout();
            return response;
        }

        const newToken = await refreshAccessToken();

        if (!newToken) {
            forceLogout();
            return response;
        }

        return request(path, { method, body, headers }, true);
    }

    return response;
}

// 실패한 응답에서 사용자에게 보여줄 문장만 꺼낸다 (입력값 오류는 첫 번째 항목의 안내).
// 응답이 없거나(연결 실패) JSON이 아니면 fallback
export async function readErrorMessage(response, fallback) {

    const error = await response?.json().catch(() => null);

    return error?.errors?.[0]?.message || error?.message || fallback;
}

export const apiClient = {
    get: (path, options) => request(path, { ...options, method: "GET" }),
    post: (path, body, options) => request(path, { ...options, method: "POST", body }),
    put: (path, body, options) => request(path, { ...options, method: "PUT", body }),
    patch: (path, body, options) => request(path, { ...options, method: "PATCH", body }),
    delete: (path, options) => request(path, { ...options, method: "DELETE" })
};
