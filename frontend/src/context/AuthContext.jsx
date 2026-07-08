import { createContext, useContext, useEffect, useState } from "react";
import { apiUrl, clearSession, onForcedLogout, refreshAccessToken, setAccessToken } from "../api/client";

const AuthContext = createContext(null);

function readProfileFromStorage() {

    const loginId = localStorage.getItem("loginId");

    if (!loginId) {
        return null;
    }

    return {
        loginId,
        name: localStorage.getItem("name"),
        email: localStorage.getItem("email"),
        role: localStorage.getItem("role")
    };
}

export function AuthProvider({ children }) {

    const [auth, setAuth] = useState(null);
    const [isRestoring, setIsRestoring] = useState(true);

    // 새로고침 시 access token은 사라지므로, httpOnly refresh 쿠키로 세션 복원을 시도한다
    useEffect(() => {

        onForcedLogout(() => setAuth(null));

        const storedProfile = readProfileFromStorage();

        if (!storedProfile) {
            setIsRestoring(false);
            return;
        }

        refreshAccessToken()
            .then((token) => {

                if (!token) {
                    clearSession();
                    return;
                }

                setAuth(storedProfile);
            })
            .finally(() => setIsRestoring(false));

    }, []);

    const login = (data) => {

        localStorage.setItem("loginId", data.loginId);
        localStorage.setItem("name", data.name);
        localStorage.setItem("email", data.email);
        localStorage.setItem("role", data.role);

        setAccessToken(data.token);

        setAuth({
            loginId: data.loginId,
            name: data.name,
            email: data.email,
            role: data.role
        });
    };

    const logout = () => {

        fetch(apiUrl("/auth/logout"), {
            method: "POST",
            credentials: "include"
        }).catch(() => {});

        clearSession();
        setAuth(null);
    };

    const value = {
        loginId: auth?.loginId ?? null,
        name: auth?.name ?? null,
        email: auth?.email ?? null,
        role: auth?.role ?? null,
        isAuthenticated: !!auth,
        isRestoring,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth는 AuthProvider 내부에서만 사용할 수 있습니다.");
    }

    return context;
}
