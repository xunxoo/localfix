# 1. 빌드
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# 빌드할 때 화면에 박히는 값 (docker-compose.prod.yml의 build.args)
ARG VITE_KAKAO_MAP_KEY
RUN npm run build

# 2. 실행: nginx와 빌드한 화면만. 설정은 저장소의 nginx/ 폴더를 docker-compose.prod.yml이 넣는다
FROM nginx:1.30-alpine
COPY --from=build /app/dist /usr/share/nginx/html
