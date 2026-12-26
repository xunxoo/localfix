# 실행과 테스트

서버에 올리는 방법은 [배포 문서](../deploy/README.md)에 있습니다.

## 폴더

```
backend/    Spring Boot (Java 21)
frontend/   React (Vite)
nginx/      배포용 nginx 설정과 검사
deploy/     배포 문서, DB 백업 스크립트
docs/       문서
```

백엔드는 기능별로 폴더를 나눴습니다(`backend/src/main/java/com/junsu/localfix`).

| 폴더 | 내용 |
|---|---|
| `ai` | Gemini 호출, 답 읽기, 하루 횟수 제한 |
| `auth`, `security` | 가입, 로그인, 토큰, 요청 횟수 제한 |
| `report` | 신고, 사진 올리기, 중복 찾기 |
| `storage` | 사진 저장 (내 컴퓨터 또는 S3) |
| `inquiry`, `notice`, `statistics` | 문의, 공지, 관리자 통계 |

## 내 컴퓨터에서 실행

필요한 것: JDK 21, Node.js 20.19 이상, Docker, Gemini API 키, 카카오 REST API 키와 JavaScript 키

**1. DB와 백엔드**

```bash
docker compose up -d     # MySQL (비밀번호를 정하지 않으면 changeme)
cd backend
cp src/main/resources/application-local.yaml.example src/main/resources/application-local.yaml
./gradlew bootRun        # Windows: .\gradlew.bat bootRun
```

켜기 전에 `application-local.yaml`에 아래 값을 채웁니다. 이 파일은 깃허브에 올라가지 않습니다.

| 값 | 설명 |
|---|---|
| `spring.datasource.password` | MySQL 비밀번호 |
| `gemini.api-key` | Gemini API 키 |
| `kakao.rest-api-key` | 위치를 주소로 바꿀 때 쓰는 키 |
| `jwt.secret` | 로그인 토큰 서명 키. `openssl rand -base64 64`로 만듭니다 |
| `admin.signup-code` | 가입할 때 넣으면 관리자가 되는 코드 |

테이블은 켜질 때 Flyway가 만듭니다. API 목록은 http://localhost:8081/swagger-ui.html 에서 볼 수 있습니다.

**2. 프론트엔드**

```bash
cd frontend
cp .env.example .env     # 카카오 JavaScript 키를 채웁니다
npm install
npm run dev              # http://localhost:5173
```

## 테스트

```bash
cd backend && ./gradlew test                     # Docker가 켜져 있어야 함
cd frontend && npm run lint && npm run build
sh nginx/test.sh                                 # Docker가 켜져 있어야 함
```

PR을 열거나 main에 올리면 GitHub Actions가 모두 돌립니다. 백엔드 테스트는 이런 것을 확인합니다.

| 테스트 | 확인하는 것 |
|---|---|
| `MySqlMigrationIntegrationTest` | 진짜 MySQL 8.0에서 테이블 만들기, 외래 키, 가입부터 신고까지 |
| `AuthRefreshFlowIntegrationTest` | 토큰을 새로 받으면 예전 토큰은 못 쓰는지, 로그아웃 |
| `RateLimitFilterWebMvcTest` | 횟수를 넘으면 막는지, 헤더를 꾸며도 막히는지 |

나머지 테스트는 빠르게 돌도록 메모리 DB(H2)를 씁니다. MySQL 테스트만 Testcontainers로 DB를 따로 띄우므로 로컬 DB는 건드리지 않습니다.
