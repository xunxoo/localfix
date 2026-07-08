import { Link, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import LogoMark from "../common/LogoMark";
import "./Navbar.css";

function Navbar() {

    const navigate = useNavigate();

    const { loginId, role, logout: clearAuth } = useAuth();

    const logout = () => {

        const result = window.confirm(
            "로그아웃 하시겠습니까?"
        );

        if (!result) {
            return;
        }

        clearAuth();

        navigate("/");

    };

    return (

        <header className="navbar">

            <div className="navbar-container">

                {/* ===========================
                    Logo
                =========================== */}

                <Link
                    to="/"
                    className="navbar-logo"
                >

                    <LogoMark className="logo-icon-badge" />

                    <div className="logo-box">

                        <span className="logo-title">
                            LocalFix
                        </span>

                        <span className="logo-subtitle">
                            AI 기반 지역 문제 신고 플랫폼
                        </span>

                    </div>

                </Link>

                {/* ===========================
                    Menu
                =========================== */}

                <nav className="navbar-menu">

                    {

                        role === "ADMIN"

                            ? (

                                <>

                                    <Link
                                        to="/admin/reports"
                                        className="nav-item"
                                    >
                                        신고관리
                                    </Link>

                                    <Link
                                        to="/admin/inquiries"
                                        className="nav-item"
                                    >
                                        문의관리
                                    </Link>

                                    <Link
                                        to="/admin/blindspot-map"
                                        className="nav-item"
                                    >
                                        사각지대 분석
                                    </Link>

                                    <Link
                                        to="/notices"
                                        className="nav-item"
                                    >
                                        공지사항
                                    </Link>

                                    <Link
                                        to="/admin/profile"
                                        className="nav-item"
                                    >
                                        마이페이지
                                    </Link>

                                </>

                            ) : (

                                <>

                                    <Link
                                        to="/user/reports/new"
                                        className="report-button"
                                    >

                                        <Plus size={18} />

                                        신고하기

                                    </Link>

                                    <Link
                                        to="/user/inquiries/new"
                                        className="nav-item"
                                    >
                                        문의하기
                                    </Link>

                                    <Link
                                        to="/notices"
                                        className="nav-item"
                                    >
                                        공지사항
                                    </Link>

                                    <Link
                                        to="/user/profile"
                                        className="nav-item"
                                    >
                                        마이페이지
                                    </Link>

                                </>

                            )

                    }

                </nav>

                {/* ===========================
                    Right
                =========================== */}

                <div className="navbar-right">

                    {

                        loginId ? (

                            <>

                                <div className="profile-circle">

                                    {

                                        loginId
                                            .charAt(0)
                                            .toUpperCase()

                                    }

                                </div>

                                <div className="user-info">

                                    <span className="user-name">

                                        {loginId}

                                    </span>

                                    <span className="user-role">

                                        {

                                            role === "ADMIN"

                                                ? "관리자"

                                                : "일반회원"

                                        }

                                    </span>

                                </div>

                                <button
                                    className="logout-btn"
                                    onClick={logout}
                                >

                                    로그아웃

                                </button>

                            </>

                        ) : (

                            <>

                                <Link
                                    to="/login"
                                    className="login-link"
                                >

                                    로그인

                                </Link>

                                <Link
                                    to="/register"
                                    className="register-btn"
                                >

                                    회원가입

                                </Link>

                            </>

                        )

                    }

                </div>

            </div>

        </header>

    );

}

export default Navbar;