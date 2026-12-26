import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import LogoMark from "../common/LogoMark";
import "./Navbar.css";

function Navbar() {

    const navigate = useNavigate();

    const location = useLocation();

    const { loginId, role, logout: clearAuth } = useAuth();

    // 휴대폰에서만 쓰는 메뉴 열림 상태 (넓은 화면에서는 메뉴가 항상 보인다)
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuButtonRef = useRef(null);

    useEffect(() => {
        setIsMenuOpen(false);
    }, [location.key]);

    useEffect(() => {

        if (!isMenuOpen) return;

        const closeOnEscape = (e) => {

            if (e.key === "Escape") {
                setIsMenuOpen(false);
                menuButtonRef.current?.focus();
            }

        };

        window.addEventListener("keydown", closeOnEscape);

        return () => window.removeEventListener("keydown", closeOnEscape);

    }, [isMenuOpen]);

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

                <button
                    ref={menuButtonRef}
                    type="button"
                    className="menu-toggle"
                    aria-label={isMenuOpen ? "메뉴 닫기" : "메뉴 열기"}
                    aria-expanded={isMenuOpen}
                    aria-controls="navbar-collapse"
                    onClick={() => setIsMenuOpen(open => !open)}
                >
                    {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>

                <div
                    id="navbar-collapse"
                    className={`navbar-collapse ${isMenuOpen ? "open" : ""}`}
                >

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

            </div>

        </header>

    );

}

export default Navbar;