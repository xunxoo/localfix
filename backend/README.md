# LocalFix

![CI](https://github.com/<owner>/<repo>/actions/workflows/ci.yml/badge.svg)

AI 기반 지역 문제 신고 서비스. 사진 한 장을 올리면 AI가 신고 제목·내용·카테고리·담당 부서·위험도를 자동으로 작성하고, 반경 100m 이내 기존 신고와 중복 여부까지 판별합니다.

## 왜 만들었는가

지자체 생활불편 신고는 여전히 "글을 직접 써야 하는" 진입장벽이 있고, 같은 문제가 여러 번 중복 신고되어 행정 처리 비용을 키웁니다. LocalFix는 이 두 가지를 AI로 해결합니다.

- **작성 부담 제거**: 사진 + 위치만 있으면 Gemini가 신고서 초안(제목/내용/카테고리/담당 부서/위험도)을 자동 생성
- **중복 신고 억제**: 같은 반경 안의 기존 신고들과 신규 신고를 멀티모달(이미지+텍스트)로 비교해 AI가 중복 여부를 판단

## 아키텍처

```
                        인터넷
                           │
                           ▼
                 ┌──────────────────┐
                 │  EC2 (단일 인스턴스) │
                 │ ┌──────────────┐ │
   80/443 ──────▶│ │    Nginx     │ │
                 │ │ (TLS 종료)    │ │
                 │ └──────┬───────┘ │
                 │        │ "/"      → React 빌드 정적 서빙
                 │        │ "/api/*" → 127.0.0.1:8081 프록시
                 │        ▼
                 │ ┌──────────────┐        ┌───────────────┐   ┌───────────────┐
                 │ │ Spring Boot   │───────▶│  Gemini API    │   │  Kakao API     │
                 │ │ (Docker,      │        │ (이미지 분석 /  │   │ (주소 변환)     │
                 │ │  127.0.0.1만) │        │  중복 판별)     │   │                │
                 │ └──────┬───────┘        └───────────────┘   └───────────────┘
                 │        │ (internal network, 포트 미노출)
                 │        ▼
                 │ ┌──────────────┐
                 │ │ MySQL(Docker) │
                 │ └──────────────┘
                 └──────────────────┘
                           │
                           ▼
                    S3 (이미지 저장,
                    presigned URL로만 조회)
```

- **프론트엔드**: React 19 + Vite, Kakao Map SDK로 지도/마커 렌더링, `src/api/*`가 백엔드 REST API 클라이언트 계층을 담당
- **백엔드**: Spring Boot 3.5(Java 21) 계층형 아키텍처(Controller → Service → Repository), Spring Security + JWT 하이브리드 인증(access 헤더 + refresh httpOnly 쿠키)
- **AI 연동**: `GeminiClient`(WebClient 기반 HTTP 호출) → `GeminiResponseParser`(JSON 파싱) → `ai/dto`(구조화된 결과)로 이어지는 파이프라인. 프롬프트는 `PromptTemplate`에 분리
- **배포**: RDS 대신 EC2 내 Docker MySQL(비용/단순성 우선, 단일 인스턴스 규모에 맞춤), 이미지는 S3 + presigned URL, DB 스키마는 Flyway로 버전 관리, 백엔드/MySQL 모두 EC2 밖으로 포트를 열지 않고 Nginx만 인터넷에 노출

## AI 파이프라인

### 1) 이미지 분석 → 신고서 자동 작성

```
사용자                ReportCreatePage           GeminiController        GeminiService                Gemini API
  │  사진 업로드              │                         │                       │                         │
  │─────────────────────────▶│  POST /upload           │                       │                         │
  │                          │────────────────────────▶│ (ImageController)     │                         │
  │                          │◀──────────────────────── UUID 파일명            │                         │
  │  "AI 분석" 클릭            │                         │                       │                         │
  │─────────────────────────▶│  POST /ai/analyze        │                       │                         │
  │                          │────────────────────────▶│                       │                         │
  │                          │                         │──── analyzeImage() ──▶│                         │
  │                          │                         │                       │── 이미지 Base64 + 프롬프트 ▶│
  │                          │                         │                       │◀──── JSON 응답 ───────────│
  │                          │                         │◀── AiResult(제목/카테고리/부서/위험도) ──│
  │                          │◀── 자동 채워진 폼 ────────│                       │                         │
```

### 2) 반경 100m 멀티모달 중복 판별

`POST /reports/check-duplicate` 호출 시:

1. `ReportRepository.findNearbyReportsWithin100m` — Haversine 공식 native query로 반경 100m·상태(접수/처리중) 후보 최대 5건 조회
2. 후보가 없으면 AI 호출 없이 즉시 "중복 아님" 반환 (비용 절감)
3. 후보가 있으면 `GeminiService.checkDuplicateWithAi`가 신규 신고 이미지·텍스트와 각 후보 이미지·텍스트를 하나의 멀티모달 요청으로 묶어 Gemini에 전달, 동일 사안인지 판단
4. Gemini 호출이 실패하면 예외를 삼키지 않고 `warn` 로깅 후 `aiCheckSkipped: true` 플래그와 함께 "중복 아님"으로 안전하게 폴백 (사용자 신고 흐름이 AI 장애로 막히지 않도록)

## 기술 스택

| 영역 | 스택 |
|------|------|
| 백엔드 | Spring Boot 3.5, Java 21, Spring Security(JWT 하이브리드), Spring Data JPA, MySQL, Flyway |
| Rate limiting | Bucket4j + Caffeine (in-memory, 단일 인스턴스 전제) |
| 이미지 저장소 | AWS S3 (prod) / 로컬 파일시스템 (dev), presigned URL 조회 |
| AI 연동 | Google Gemini API (WebClient), 구조화 프롬프트 + JSON 파싱 |
| 프론트엔드 | React 19, Vite, React Router 7, Kakao Maps SDK, react-hot-toast |
| 배포 | Docker / docker compose, Nginx (TLS 종료 + 리버스 프록시), GitHub Actions |
| 문서화 | springdoc-openapi (Swagger UI, dev 전용 — prod는 차단) |
| 테스트 | JUnit 5, Mockito, Spring MockMvc, H2 (테스트 전용 DB) |

## 실행 방법

### 사전 준비

- JDK 21, Node.js 18+, Docker (MySQL 컨테이너용 — 직접 설치한 MySQL 8을 써도 무방)
- Gemini API 키, Kakao REST API 키 / JS 키 (각 서비스 콘솔에서 발급)

### 백엔드

```bash
cd LocalFix-backend
docker compose -f docker-compose.local.yml up -d   # MySQL만 (root/DB_PASSWORD)
cp src/main/resources/application-local.yaml.example src/main/resources/application-local.yaml
# application-local.yaml에 DB 비밀번호, Gemini/Kakao 키, JWT secret, 관리자 가입 코드 입력
./gradlew bootRun
```

기동 시 Flyway가 스키마(`src/main/resources/db/migration`)를 자동 적용한다 — 별도 DDL 실행 불필요.

기본 포트는 `8081`. 서버가 뜨면 Swagger UI에서 전체 API를 확인할 수 있습니다: `http://localhost:8081/swagger-ui.html`

### 프론트엔드

```bash
cd LocalFix-frontend
cp .env.example .env
# .env에 카카오맵 JS 키, API base URL 입력
npm install
npm run dev
```

기본 포트는 `5173`.

### 환경변수

**백엔드** (로컬은 `application-local.yaml`에, 배포는 `scripts/load-env.sh`가 SSM에서 받아 `.env`로 생성 — 둘 다 커밋 대상 아님)

| 변수 | 설명 | 적용 범위 |
|------|------|------|
| `DB_PASSWORD` | MySQL 접속 비밀번호 | 공통 |
| `GEMINI_API_KEY` | Google Gemini API 키 | 공통 |
| `KAKAO_REST_API_KEY` | Kakao 주소 변환(REST) API 키 | 공통 |
| `JWT_SECRET` | JWT 서명 키 (`openssl rand -base64 64` 등으로 생성) | 공통 |
| `ADMIN_SIGNUP_CODE` | 회원가입 시 관리자 권한을 부여하는 코드 | 공통 |
| `CORS_ALLOWED_ORIGINS` | 허용할 프론트 오리진 (배포는 실제 서비스 도메인) | prod |
| `AWS_S3_BUCKET_NAME` | 이미지 업로드 S3 버킷 이름 | prod |
| `AWS_REGION` | 기본값 `ap-northeast-2` | prod |
| `BACKUP_S3_BUCKET_NAME` | `deploy/backup.sh`가 덤프를 올릴 백업 전용 버킷 (이미지 버킷과 분리) | 배포 스크립트 |

access token 만료(`jwt.expiration`, 30분)와 refresh token 만료(`jwt.refresh-expiration`, 7일), 쿠키 `Secure` 플래그(`app.cookie.secure`, dev만 `false`)는 프로필별 yaml에 이미 값이 있어 별도 환경변수가 필요 없다.

**프론트엔드** (`.env`, 커밋 대상 아님)

| 변수 | 설명 |
|------|------|
| `VITE_KAKAO_MAP_KEY` | Kakao Maps JavaScript SDK 키 |
| `VITE_API_BASE_URL` | 백엔드 API base URL (기본 `http://localhost:8081`) |

## 배포

EC2 단일 인스턴스 + Docker + Nginx + S3 구성. 초기 세팅 절차(보안 그룹, IAM Role, SSM 파라미터, certbot, 백업)는 [`deploy/README.md`](deploy/README.md) 참고. CI는 push/PR마다 백엔드 테스트 + 프론트 빌드를 돌리고(`.github/workflows/ci.yml`), main 브랜치 푸시 시 SSM Send-Command로 배포합니다(`.github/workflows/deploy.yml`).

## 테스트

```bash
cd LocalFix-backend
./gradlew test
```

- **단위 테스트**: `ReportService`(작성자 본인 검증, 상태 전이 규칙), `DuplicateService`(Gemini 응답 mock), `JwtUtil`(토큰 생성/검증/만료)
- **웹 계층 테스트**: `ReportController` — 인증 자체가 없는 요청은 401, 인증은 됐지만 권한이 부족한 요청은 403(`SecurityConfig`의 `authenticationEntryPoint`/`accessDeniedHandler` 분리), 입력 검증 실패(400), 존재하지 않는 리소스 조회(404)를 실제 필터 체인으로 검증
- **통합 테스트**: `AuthRefreshFlowIntegrationTest` — 실제 스프링 컨텍스트(H2)로 로그인→refresh rotation→구 토큰 재사용 차단→로그아웃 흐름 검증
- **Rate limit 테스트**: `RateLimitFilterWebMvcTest` — 로그인 6연속 시도 6번째 429, AI 분석 4연속 호출 4번째 429

## 설계 결정 / 트러블슈팅

- **AI 응답 실패를 조용히 삼키지 않는다**: 초기 구현은 Gemini 중복 판별 실패 시 그냥 "중복 아님"으로 넘어갔습니다. 지금은 `aiCheckSkipped` 플래그로 클라이언트/로그 양쪽에서 "AI가 실제로 판단한 것"과 "AI 호출이 실패해 기본값으로 넘어간 것"을 구분합니다.
- **AI 판정은 참고용, 최종 검증은 서버가 한다**: Gemini가 "이 ID와 중복"이라고 응답해도 그 값을 그대로 신뢰하지 않습니다. `DuplicateService.judgeDuplicate`가 SQL로 미리 조회해둔 반경 100m 후보 목록 안에 AI가 지목한 ID가 실제로 있는지 대조한 뒤에만 중복으로 확정합니다 — 프롬프트 인젝션이나 모델 환각으로 임의 ID가 나와도 서버가 걸러냅니다.
- **파일 업로드는 UUID로 재생성**: 원본 파일명을 그대로 저장하면 path traversal과 파일명 충돌 위험이 있어, 확장자·MIME 타입을 화이트리스트로 검증한 뒤 `UUID + 확장자`로만 저장합니다. 매직 바이트 검증 + 서버 측 재인코딩으로 위장 파일을 걸러내고 EXIF(GPS) 메타데이터도 함께 제거합니다.
- **이미지는 S3 + presigned URL, 직접 공개 경로 없음**: 예전에는 `/uploads/**`를 인증 없이 공개해 `<img>` 태그의 "Authorization 헤더를 못 보내는" 문제를 우회했습니다. 지금은 `GET /images/{fileName}/url`(인증 필요)이 10분짜리 단명 URL을 발급하고, 그 URL로만 실제 이미지에 접근합니다. 로컬 개발 환경은 실제 S3가 없으므로 JWT 기반 단명 토큰을 발급해 같은 흐름을 흉내냅니다(`StorageService` 인터페이스로 로컬/S3 구현체 분리).
- **JWT를 access(헤더) + refresh(httpOnly 쿠키)로 이원화**: 기존에는 만료 1시간짜리 access token 하나만 localStorage에 저장했는데, XSS가 한 번 터지면 토큰이 통째로 탈취되는 구조였습니다. 지금은 access token(30분)을 메모리에만 두고, refresh token(7일)은 httpOnly+Secure+SameSite=Strict 쿠키로만 오가며 DB에는 SHA-256 해시만 저장하고 매 refresh마다 rotation합니다. 탈취 가능한 대상을 "단명 메모리 토큰"으로 좁히는 게 목적이라 CSRF 방어(SameSite=Strict, 상태변경 API는 헤더 인증 유지)와 트레이드오프를 함께 고려했습니다.
- **Rate limit은 Redis 없이 in-memory**: 로그인 브루트포스와 Gemini 비용 남용을 막기 위한 것이지, 여러 인스턴스가 상태를 공유해야 하는 요구사항이 아직 없습니다(EC2 단일 인스턴스 전제). Bucket4j + Caffeine으로 충분하고, 인스턴스를 늘리는 시점에 분산 스토어로 교체하면 됩니다.
- **인가는 URL 매처 레벨에서 명시적으로**: 컨트롤러 메서드에 흩어진 권한 체크 대신 `SecurityConfig`의 `authorizeHttpRequests`에서 관리자 전용 경로(`/admin/**`, 신고 상태 변경, 공지 작성 등)를 한곳에 모아 관리합니다. 인증 자체가 없는 요청(401)과 인증은 됐지만 권한이 부족한 요청(403)도 `authenticationEntryPoint`/`accessDeniedHandler`로 분리해 프론트의 401 감지 자동 refresh가 정상 동작하게 했습니다.
- **반경 검색은 바운딩 박스 사전 필터 + 복합 인덱스**: Haversine 계산(`acos`/`cos`/`sin`)은 인덱스를 탈 수 없어 데이터가 늘어나면 매 요청 full scan이 됩니다. `category`/`status`/위경도 순 복합 인덱스로 먼저 후보를 좁히고, 그 안에서만 정확한 Haversine 거리를 계산하도록 바꿨습니다. 신고량이 훨씬 커지면 MySQL 공간 인덱스(`ST_Distance_Sphere` + `SPATIAL INDEX`) 전환이 다음 개선 과제입니다.
- **DB 스키마는 Flyway, dev도 `ddl-auto: validate`**: Hibernate `ddl-auto: update`는 배포 환경에서 예측 불가능한 스키마 변경을 만들 수 있어 위험합니다. 실제 dev DB에 이미 있던 스키마는 `V1__init.sql`로 baseline 처리(`baseline-on-migrate`)하고, 이후 변경은 전부 새 마이그레이션 파일로 남깁니다.

## 프로젝트 구조

```
LocalFix-backend/    # Spring Boot 백엔드
  src/main/java/com/junsu/localfix/
    ai/              # Gemini 연동 (Client / ResponseParser / PromptTemplate / ImageEncoder)
    auth/            # 회원가입 / 로그인 / refresh / logout
    report/          # 신고 CRUD, 이미지 업로드
    storage/         # StorageService (Local / S3)
    inquiry/         # 문의 CRUD
    notice/          # 공지 CRUD
    statistics/      # 관리자 통계
    security/        # JWT 발급/검증, JwtFilter, RateLimitFilter, RefreshTokenService
    config/          # SecurityConfig, AwsConfig
    common/          # 예외, 공통 응답 DTO, GlobalExceptionHandler
  src/main/resources/db/migration/   # Flyway 마이그레이션
  src/test/java/     # 단위 / 웹 계층 / 통합 테스트
  deploy/            # Nginx 설정, DB 백업 스크립트, EC2 세팅 가이드
  scripts/           # SSM → .env 생성 스크립트
  .github/workflows/ # CI / 배포 파이프라인
  Dockerfile, docker-compose.yml(배포용), docker-compose.local.yml(로컬 MySQL만)

LocalFix-frontend/    # React 프론트엔드
  src/api/            # 백엔드 REST API 클라이언트 계층
  src/context/        # 인증 상태(AuthContext)
  src/pages/          # 라우트별 페이지
  src/components/     # 재사용 컴포넌트
  src/hooks/          # 데이터 fetching / 지도 / AI 분석 / 이미지 URL 훅
```
