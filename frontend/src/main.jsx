import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import "tailwindcss";
import "./styles/unified.css";

import HomePage from "./pages/HomePage.jsx";
import MyPage from "./pages/mypage/MyPage.jsx";
import AdminMyPage from "./pages/admin/AdminMyPage.jsx";

import ReportCreatePage from "./pages/report/ReportCreatePage.jsx";
import ReportDetailPage from "./pages/report/ReportDetailPage.jsx";

import LoginPage from "./pages/auth/LoginPage.jsx";
import RegisterPage from "./pages/auth/RegisterPage.jsx";

import AdminReportsPage from "./pages/admin/AdminReportsPage.jsx";
import AdminInquiryPage from "./pages/admin/AdminInquiryPage.jsx";

import InquiryCreatePage from "./pages/inquiry/InquiryCreatePage.jsx";
import InquiryDetailPage from "./pages/inquiry/InquiryDetailPage.jsx";

import NoticeListPage from "./pages/notice/NoticeListPage.jsx";
import NoticeDetailPage from "./pages/notice/NoticeDetailPage.jsx";
import AdminNoticeCreatePage from "./pages/admin/AdminNoticeCreatePage.jsx";
import NoticeEditPage from "./pages/admin/NoticeEditPage.jsx";

import AdminBlindspotMapPage from "./pages/admin/AdminBlindspotMapPage.jsx";

import RoleRoute from "./components/common/RoleRoute";
import ScrollToTop from "./components/common/ScrollToTop";
import ToastHost from "./components/common/ToastHost";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";

// "/"는 실제 화면 없이 로그인 여부에 따라 /homepage 또는 /login으로 보내는
// 리다이렉트 전용 경로 (navigate("/")로 홈에 돌아가려는 기존 코드들과의 호환용)
function RootRedirect() {
    const { isAuthenticated, isRestoring } = useAuth();
    if (isRestoring) return null;
    return <Navigate to={isAuthenticated ? "/homepage" : "/login"} replace />;
}

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
        <AuthProvider>

            <ScrollToTop />
            <ToastHost />

            <Routes>

                {/* ===========================
                    공통 (로그인 없이 접근 가능)
                =========================== */}

                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* ===========================
                    공통 (로그인만 하면 역할 무관하게 접근 가능)
                =========================== */}

                <Route path="/" element={<RootRedirect />} />

                <Route
                    path="/homepage"
                    element={
                        <RoleRoute>
                            <HomePage />
                        </RoleRoute>
                    }
                />

                {/* 신고 상세 (회원 + 관리자) */}
                <Route
                    path="/reports/:id"
                    element={
                        <RoleRoute>
                            <ReportDetailPage />
                        </RoleRoute>
                    }
                />

                {/* 문의 상세 (회원 + 관리자) */}
                <Route
                    path="/inquiries/:id"
                    element={
                        <RoleRoute>
                            <InquiryDetailPage />
                        </RoleRoute>
                    }
                />

                {/* 공지 */}
                <Route
                    path="/notices"
                    element={
                        <RoleRoute>
                            <NoticeListPage />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/notices/:id"
                    element={
                        <RoleRoute>
                            <NoticeDetailPage />
                        </RoleRoute>
                    }
                />

                {/* ===========================
                    회원(USER)
                =========================== */}

                <Route
                    path="/user/profile"
                    element={
                        <RoleRoute allow={["USER"]}>
                            <MyPage />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/user/reports/new"
                    element={
                        <RoleRoute allow={["USER"]}>
                            <ReportCreatePage />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/user/reports/:id/edit"
                    element={
                        <RoleRoute allow={["USER"]}>
                            <ReportCreatePage />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/user/inquiries/new"
                    element={
                        <RoleRoute allow={["USER"]}>
                            <InquiryCreatePage />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/user/inquiries/:id/edit"
                    element={
                        <RoleRoute allow={["USER"]}>
                            <InquiryCreatePage />
                        </RoleRoute>
                    }
                />

                {/* ===========================
                    관리자(ADMIN)
                =========================== */}

                <Route
                    path="/admin/profile"
                    element={
                        <RoleRoute allow={["ADMIN"]}>
                            <AdminMyPage />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/admin/reports"
                    element={
                        <RoleRoute allow={["ADMIN"]}>
                            <AdminReportsPage />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/admin/inquiries"
                    element={
                        <RoleRoute allow={["ADMIN"]}>
                            <AdminInquiryPage />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/admin/blindspot-map"
                    element={
                        <RoleRoute allow={["ADMIN"]}>
                            <AdminBlindspotMapPage />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/admin/notices/new"
                    element={
                        <RoleRoute allow={["ADMIN"]}>
                            <AdminNoticeCreatePage />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/admin/notices/:id/edit"
                    element={
                        <RoleRoute allow={["ADMIN"]}>
                            <NoticeEditPage />
                        </RoleRoute>
                    }
                />

            </Routes>

        </AuthProvider>
        </BrowserRouter>
    </StrictMode>
);