import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login as loginRequest } from "../../api/auth";
import { readErrorMessage } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import ShaderBackground from "../../components/common/ShaderBackground";
import LogoMark from "../../components/common/LogoMark";
import "./LoginPage.css";
import { toast } from "../../utils/toast";

function LoginPage() {

    const navigate = useNavigate();
    const { isAuthenticated, login: setAuthSession } = useAuth();

    useEffect(() => {

        if (isAuthenticated) {
            navigate("/");
        }

    }, [isAuthenticated, navigate]);

    const [loginId, setLoginId] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const login = async () => {

        if (!loginId.trim()) {
            toast("아이디를 입력해주세요.");
            return;
        }

        if (!password.trim()) {
            toast("비밀번호를 입력해주세요.");
            return;
        }

        setIsLoading(true);

        try {

            const response = await loginRequest({
                loginId,
                password
            });

            if (!response.ok) {
                toast(await readErrorMessage(response, "로그인에 실패했습니다."));
                return;
            }

            const result = await response.json();

            setAuthSession(result);

            toast("로그인 성공");

            navigate("/");

        } catch (e) {

            console.error(e);
            toast("서버 연결에 실패했습니다.");

        } finally {

            setIsLoading(false);

        }

    };

    const handleKeyPress = (e) => {

        if (e.key === "Enter") {
            login();
        }

    };

    return (

        <div className="login-page">

            {/* 좌측 브랜드 패널 (모바일에서는 숨김) */}
            <aside className="login-brand">

                <ShaderBackground />

                <div className="brand-mark">
                    <LogoMark className="mark" />
                    <div className="brand-text">
                        <span className="brand-name">LocalFix</span>
                        <span className="brand-subtitle">AI 기반 지역 문제 신고 플랫폼</span>
                    </div>
                </div>

                <div className="brand-copy">
                    <h2>우리 동네의 문제,<br />함께 해결해요.</h2>
                    <p>사진 한 장이면 AI가 유형을 분류하고 접수까지. 지역 문제 해결의 가장 빠른 길.</p>
                </div>

            </aside>

            {/* 우측 로그인 폼 */}
            <main className="login-main">

                <div className="login-box">

                    <header className="login-head">
                        <h1>로그인</h1>
                        <p>AI 지역 문제 신고 플랫폼에 로그인하세요</p>
                    </header>

                    <form className="login-form" onSubmit={(e) => e.preventDefault()}>

                        <div className="field">
                            <label htmlFor="loginId">아이디</label>
                            <input
                                id="loginId"
                                type="text"
                                placeholder="아이디를 입력하세요"
                                value={loginId}
                                onChange={(e) => setLoginId(e.target.value)}
                                onKeyDown={handleKeyPress}
                            />
                        </div>

                        <div className="field">
                            <label htmlFor="password">비밀번호</label>
                            <div className="field-input">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="비밀번호를 입력하세요"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    onKeyDown={handleKeyPress}
                                />
                                <button
                                    type="button"
                                    className="pw-toggle"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label="비밀번호 표시 전환"
                                >
                                    {showPassword ? (
                                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                                            <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                                            <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                                            <line x1="2" y1="2" x2="22" y2="22" />
                                        </svg>
                                    ) : (
                                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                                            <circle cx="12" cy="12" r="3" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="login-submit"
                            onClick={login}
                            disabled={isLoading}
                        >
                            {isLoading ? "로그인 중..." : "로그인"}
                        </button>

                    </form>

                    <footer className="login-foot">
                        <p>
                            계정이 없으신가요?{" "}
                            <Link to="/register" className="foot-link">
                                회원가입
                            </Link>
                        </p>
                    </footer>

                </div>

            </main>

        </div>

    );

}

export default LoginPage;
