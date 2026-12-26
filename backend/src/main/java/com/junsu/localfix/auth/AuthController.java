package com.junsu.localfix.auth;

import com.junsu.localfix.auth.dto.LoginRequest;
import com.junsu.localfix.auth.dto.LoginResponse;
import com.junsu.localfix.auth.dto.RegisterRequest;
import com.junsu.localfix.auth.dto.TokenResponse;
import com.junsu.localfix.common.exception.DuplicateEmailException;
import com.junsu.localfix.common.exception.DuplicateLoginIdException;
import com.junsu.localfix.common.exception.InvalidCredentialsException;
import com.junsu.localfix.common.exception.InvalidRefreshTokenException;
import com.junsu.localfix.security.JwtUtil;
import com.junsu.localfix.security.RefreshTokenService;
import com.junsu.localfix.user.User;
import com.junsu.localfix.user.UserRepository;
import com.junsu.localfix.user.UserRole;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private static final String REFRESH_COOKIE_NAME = "refreshToken";
    // 배포 환경에서는 Nginx가 "/api" 접두사를 벗기고 이 컨트롤러(루트 "/auth")로 프록시하므로,
    // 브라우저 기준 실제 요청 경로는 "/api/auth/..."이다. Path를 "/auth"로 좁혀두면
    // "/api/auth/refresh" 요청과 매칭되지 않아 쿠키가 아예 전송되지 않는다.
    // 로컬 dev(프록시 없이 "/auth" 그대로 노출)와 배포 양쪽에서 다 동작하도록 "/"로 둔다.
    private static final String REFRESH_COOKIE_PATH = "/";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final RefreshTokenService refreshTokenService;

    @Value("${admin.signup-code}")
    private String adminSignupCode;

    @Value("${app.cookie.secure}")
    private boolean cookieSecure;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil,
            RefreshTokenService refreshTokenService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.refreshTokenService = refreshTokenService;
    }

    @PostMapping("/register")
    public String register(@Valid @RequestBody RegisterRequest request) {

        checkNotTaken(request);

        UserRole role = UserRole.USER;

        if (request.getAdminCode() != null && MessageDigest.isEqual(
                adminSignupCode.getBytes(StandardCharsets.UTF_8),
                request.getAdminCode().getBytes(StandardCharsets.UTF_8)
        )) {
            role = UserRole.ADMIN;
        }

        User user = new User(
                request.getLoginId(),
                passwordEncoder.encode(request.getPassword()),
                request.getName(),
                request.getEmail(),
                role
        );

        try {
            userRepository.save(user);
        } catch (DataIntegrityViolationException e) {
            // 위 확인과 저장 사이에 같은 아이디나 이메일로 먼저 가입한 사람이 있는 경우
            checkNotTaken(request);
            throw e;
        }

        return "회원가입 성공";
    }

    private void checkNotTaken(RegisterRequest request) {

        if (userRepository.findByLoginId(request.getLoginId()).isPresent()) {
            throw new DuplicateLoginIdException("이미 존재하는 아이디입니다.");
        }

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new DuplicateEmailException("이미 사용 중인 이메일입니다.");
        }
    }

    @PostMapping("/login")
    public LoginResponse login(
            @RequestBody LoginRequest request,
            HttpServletResponse response
    ) {

        User user = userRepository.findByLoginId(request.getLoginId())
                .orElseThrow(() -> new InvalidCredentialsException("아이디 또는 비밀번호가 올바르지 않습니다."));

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword()
        )) {
            throw new InvalidCredentialsException("아이디 또는 비밀번호가 올바르지 않습니다.");
        }

        String accessToken = jwtUtil.generateToken(user.getLoginId(), user.getRole().name());
        String refreshToken = refreshTokenService.issue(user.getId());

        addRefreshCookie(response, refreshToken);

        return new LoginResponse(
                user.getId(),
                user.getLoginId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name(),
                accessToken
        );
    }

    // access token 재발급: 쿠키의 refresh token을 검증 후 rotation(폐기 + 재발급)한다
    @PostMapping("/refresh")
    public TokenResponse refresh(
            @CookieValue(value = REFRESH_COOKIE_NAME, required = false) String refreshTokenCookie,
            HttpServletResponse response
    ) {

        if (refreshTokenCookie == null) {
            throw new InvalidRefreshTokenException("refresh token이 존재하지 않습니다.");
        }

        RefreshTokenService.RotationResult rotation = refreshTokenService.rotate(refreshTokenCookie);

        User user = userRepository.findById(rotation.userId())
                .orElseThrow(() -> new InvalidRefreshTokenException("사용자를 찾을 수 없습니다."));

        String accessToken = jwtUtil.generateToken(user.getLoginId(), user.getRole().name());

        addRefreshCookie(response, rotation.newRawToken());

        return new TokenResponse(accessToken);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @CookieValue(value = REFRESH_COOKIE_NAME, required = false) String refreshTokenCookie,
            HttpServletResponse response
    ) {

        if (refreshTokenCookie != null) {
            refreshTokenService.revoke(refreshTokenCookie);
        }

        expireRefreshCookie(response);

        return ResponseEntity.noContent().build();
    }

    private void addRefreshCookie(HttpServletResponse response, String rawRefreshToken) {

        ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE_NAME, rawRefreshToken)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Strict")
                .path(REFRESH_COOKIE_PATH)
                .maxAge(Duration.ofMillis(refreshTokenService.getRefreshExpirationMillis()))
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private void expireRefreshCookie(HttpServletResponse response) {

        ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE_NAME, "")
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Strict")
                .path(REFRESH_COOKIE_PATH)
                .maxAge(0)
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}