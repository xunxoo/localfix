import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register as registerRequest } from "../../api/auth";
import { readErrorMessage } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import ShaderBackground from "../../components/common/ShaderBackground";
import LogoMark from "../../components/common/LogoMark";
import "./LoginPage.css";
import { toast } from "../../utils/toast";

function RegisterPage() {

    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    useEffect(() => {

        if (isAuthenticated) {
            navigate("/");
        }

    }, [isAuthenticated, navigate]);

    const [loginId, setLoginId] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [adminCode, setAdminCode] = useState(""); // 관리자 코드
    const [showPassword, setShowPassword] = useState(false);
    const [showAdminCode, setShowAdminCode] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const register = async () => {
        const idRegex = /^[a-z0-9]{4,20}$/;

        if (!idRegex.test(loginId)) {
            toast("아이디는 영어 소문자와 숫자만 사용 가능합니다. (4-20자)");
            return;
        }

        const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,20}$/;

        if (!passwordRegex.test(password)) {
            toast("비밀번호는 대문자, 소문자, 숫자를 포함해야 합니다. (8-20자)");
            return;
        }

        const nameRegex = /^[가-힣]{2,10}$/;

        if (!nameRegex.test(name)) {
            toast("이름은 한글만 입력 가능합니다. (2-10자)");
            return;
        }

        if (!email.includes("@")) {
            toast("올바른 이메일을 입력해주세요.");
            return;
        }

        setIsLoading(true);

        try {
            const response = await registerRequest({
                loginId,
                password,
                name,
                email,
                adminCode
            });

            if (response.ok) {
                toast("회원가입 성공");
                navigate("/login");
            } else {
                toast(await readErrorMessage(response, "회원가입에 실패했습니다."));
                setIsLoading(false);
            }
        } catch (e) {
            console.error(e);
            toast("서버 연결에 실패했습니다.");
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            register();
        }
    };

    if (isAuthenticated) {
        return null;
    }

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

            {/* 우측 회원가입 폼 */}
            <main className="login-main">

                <div className="login-box">

                    <header className="login-head">
                        <h1>회원가입</h1>
                        <p>새로운 계정을 만들어 시작하세요</p>
                    </header>

                    <form className="login-form" onSubmit={(e) => e.preventDefault()}>

                        <div className="field">
                            <label htmlFor="loginId">아이디</label>
                            <input
                                id="loginId"
                                type="text"
                                placeholder="영문 소문자, 숫자 (4-20자)"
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
                                    placeholder="대문자, 소문자, 숫자 포함 (8-20자)"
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

                        <div className="field">
                            <label htmlFor="name">이름</label>
                            <input
                                id="name"
                                type="text"
                                placeholder="한글 이름 (2-10자)"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                onKeyDown={handleKeyPress}
                            />
                        </div>

                        <div className="field">
                            <label htmlFor="email">이메일</label>
                            <input
                                id="email"
                                type="email"
                                placeholder="example@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                onKeyDown={handleKeyPress}
                            />
                        </div>

                        {/* 관리자 코드 (선택) */}
                        <div className="field">
                            <label htmlFor="adminCode">관리자 코드 (선택)</label>
                            <div className="field-input">
                                <input
                                    id="adminCode"
                                    type={showAdminCode ? "text" : "password"}
                                    placeholder="관리자만 입력"
                                    value={adminCode}
                                    onChange={(e) => setAdminCode(e.target.value)}
                                    onKeyDown={handleKeyPress}
                                />
                                <button
                                    type="button"
                                    className="pw-toggle"
                                    onClick={() => setShowAdminCode((v) => !v)}
                                    aria-label="관리자 코드 표시 전환"
                                >
                                    {showAdminCode ? (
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
                            onClick={register}
                            disabled={isLoading}
                        >
                            {isLoading ? "가입 중..." : "회원가입"}
                        </button>

                    </form>

                    <footer className="login-foot">
                        <p>
                            이미 계정이 있으신가요?{" "}
                            <Link to="/login" className="foot-link">
                                로그인
                            </Link>
                        </p>
                    </footer>

                </div>

            </main>

        </div>

    );

}

export default RegisterPage;
