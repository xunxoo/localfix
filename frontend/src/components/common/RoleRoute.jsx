import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// allow를 생략하면 "로그인만 되어있으면 역할 무관하게 허용"(공통 페이지)으로 동작
export default function RoleRoute({ children, allow }) {

    const { isAuthenticated, role, isRestoring } = useAuth();

    // 새로고침 직후 refresh 쿠키로 세션 복원을 시도하는 중 — 로그인 페이지로 잘못 튕기지 않도록 대기
    if (isRestoring) {
        return null;
    }

    // 로그인 안 함
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // 권한 없음
    if (allow && !allow.includes(role)) {

        // 관리자가 회원 페이지 접근
        if (role === "ADMIN") {
            return <Navigate to="/admin/profile" replace />;
        }

        // 회원이 관리자 페이지 접근
        return <Navigate to="/" replace />;
    }

    return children;
}
