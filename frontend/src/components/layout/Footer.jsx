import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LogoMark from "../common/LogoMark";
import "./Footer.css";

function Footer() {

    const { role } = useAuth();
    const isAdmin = role === "ADMIN";

    return (

        <footer className="footer">

            <div className="footer-container">

                <div className="footer-brand">

                    <div className="footer-brand-mark">

                        <LogoMark className="footer-mark-icon" />

                        <span className="footer-brand-name">
                            LocalFix
                        </span>

                    </div>

                    <p className="footer-brand-desc">
                        AI로 더 빠르고 정확하게. 지역 문제 신고의 새로운 기준.
                    </p>

                </div>

                <div className="footer-links">

                    <span className="footer-links-title">
                        서비스
                    </span>

                    <Link to={isAdmin ? "/admin/reports" : "/user/reports/new"}>
                        {isAdmin ? "신고 관리" : "신고하기"}
                    </Link>

                    <Link to="/homepage#map-section">
                        신고 지도
                    </Link>

                    <Link to="/homepage#report-section">
                        최근 신고
                    </Link>

                    {isAdmin && (
                        <Link to="/admin/blindspot-map">
                            사각지대 분석
                        </Link>
                    )}

                </div>

                <div className="footer-links">

                    <span className="footer-links-title">
                        지원
                    </span>

                    <Link to="/notices">
                        공지사항
                    </Link>

                    <Link to={isAdmin ? "/admin/inquiries" : "/user/inquiries/new"}>
                        {isAdmin ? "문의 관리" : "문의하기"}
                    </Link>

                </div>

            </div>

            <div className="footer-bottom">

                <div className="footer-bottom-inner">
                    © 2026 LocalFix. All rights reserved.
                </div>

            </div>

        </footer>

    );

}

export default Footer;
