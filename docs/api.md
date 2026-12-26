# DB와 API

## DB

![ERD](images/erd.png)

- 신고, 문의, 공지는 글쓴이의 아이디로 회원과 연결됩니다. 글이 있는 회원은 지울 수 없습니다.
- 회원을 지우면 그 회원의 로그인 토큰도 함께 지워집니다.
- `refresh_tokens`에는 토큰 원문이 아니라 해시(SHA-256)만 저장합니다.
- `reports`에는 유형, 상태, 위도, 경도 순서의 인덱스가 있습니다. 가까운 신고를 찾을 때 이 인덱스로 먼저 좁힌 뒤 정확한 거리를 계산합니다.

### DB를 바꿀 때

테이블은 Flyway가 `backend/src/main/resources/db/migration`의 SQL로 만듭니다. JPA는 엔티티와 테이블이 맞는지만 검사합니다(`ddl-auto: validate`).

- 다음 번호의 새 SQL 파일을 추가하고 엔티티도 같이 고칩니다.
- 이미 적용한 파일은 고치지 않습니다. 고치면 서버가 켜지지 않습니다.

## 로그인

| 토큰 | 기간 | 두는 곳 |
|---|---|---|
| access token | 30분 | 브라우저 메모리. `Authorization: Bearer` 헤더로 보냄 |
| refresh token | 7일 | 자바스크립트로 읽을 수 없는 쿠키 (HttpOnly, SameSite=Strict) |

- access token이 끝나면 화면이 `/auth/refresh`로 새로 받습니다. 이때 refresh token도 새것으로 바뀌고 예전 것은 못 씁니다.
- 로그인하지 않았으면 401, 권한이 없으면 403을 돌려줍니다. 화면은 401일 때만 토큰을 새로 받습니다.

## API

배포한 사이트에서는 주소 앞에 `/api`가 붙습니다.

### 누구나

| 주소 | 설명 |
|---|---|
| `POST /auth/register` | 가입 |
| `POST /auth/login`, `/logout` | 로그인, 로그아웃 |
| `POST /auth/refresh` | 토큰 새로 받기 |
| `GET /address` | 위치를 주소로 바꾸기 |

### 로그인한 사용자

| 주소 | 설명 |
|---|---|
| `GET /users/me` | 내 정보 |
| `POST /upload` | 사진 올리기 (10MB까지) |
| `GET /images/{fileName}/url` | 10분만 열리는 사진 주소 받기 |
| `POST /ai/analyze` | 사진으로 신고서 초안 만들기 |
| `POST /reports/check-duplicate` | 100m 안의 같은 신고 찾기 |
| `GET`, `POST /reports` | 신고 목록, 등록 |
| `GET /reports/my` | 내 신고 |
| `GET`, `PUT`, `DELETE /reports/{id}` | 신고 상세, 수정, 삭제 |
| `GET /notices`, `/notices/popup`, `/notices/{id}` | 공지 |
| `POST /inquiries`, `GET /inquiries/my` | 문의 등록, 내 문의 |
| `GET`, `PUT`, `DELETE /inquiries/{id}` | 문의 상세, 수정, 삭제 |

### 관리자

| 주소 | 설명 |
|---|---|
| `PATCH /reports/{id}/status` | 신고 상태 바꾸기. 처리완료가 되면 더 바꿀 수 없음 |
| `GET /inquiries`, `PATCH /inquiries/{id}/answer` | 모든 문의, 답변 |
| `POST /notices`, `PUT`, `DELETE /notices/{id}` | 공지 쓰기, 수정, 삭제 |
| `GET /admin/statistics/region-report-counts` | 지역별 신고 수 |

### 요청 제한

넘으면 429를 돌려줍니다.

| 대상 | 제한 |
|---|---|
| 로그인, 가입 | 각각 IP마다 1분 5번 |
| AI 분석, 중복 찾기 | 각각 한 사람 1분 3번 |
| AI 사용 (분석과 중복 찾기를 합쳐서) | 한 사람 하루 20번, 전체 300번 |

횟수는 서버 메모리에서 셉니다. 서버를 여러 대로 늘리면 Redis처럼 함께 쓰는 저장소로 옮겨야 합니다.

## 중복 신고를 찾는 순서

1. 같은 유형이고 아직 처리가 끝나지 않은 신고를 100m 안에서 가까운 순으로 최대 5개 찾습니다. 없으면 AI를 부르지 않습니다.
2. 새 신고와 후보들의 사진과 글을 Gemini에 함께 보내 같은 문제인지 묻습니다.
3. Gemini가 고른 신고가 후보 안에 있을 때만 중복으로 봅니다.
4. Gemini가 실패하면 중복이 아닌 것으로 넘기되, 확인하지 못했다고 함께 알려 줍니다(`aiCheckSkipped`).
