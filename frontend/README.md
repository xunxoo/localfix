# LocalFix Frontend

![CI](https://github.com/<owner>/<repo>/actions/workflows/ci.yml/badge.svg)

AI 기반 지역 문제 신고 서비스의 React 프론트엔드입니다. 프로젝트 전체 소개, 아키텍처, 실행 방법, 환경변수는 백엔드 저장소의 루트 문서를 참고하세요: [`../LocalFix-backend/README.md`](../LocalFix-backend/README.md)

## 빠른 시작

```bash
cp .env.example .env
# .env에 카카오맵 JS 키, 백엔드 API base URL 입력
npm install
npm run dev
```

## 스크립트

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 실행 (기본 포트 5173) |
| `npm run build` | 프로덕션 빌드 |
| `npm run lint` | oxlint 실행 |
| `npm run preview` | 빌드 결과 미리보기 |
