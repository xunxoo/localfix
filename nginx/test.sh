#!/bin/sh
# nginx 설정 검사. 가짜 백엔드와 가짜 인증서로 진짜 nginx를 띄워 본다. 실행: sh nginx/test.sh (Docker 필요)
set -eu
export MSYS_NO_PATHCONV=1   # 윈도우 Git Bash에서도 되게

cd "$(dirname "$0")/.."
image=nginx:1.30-alpine
name=localfix-nginx-test-$$
certs=$(mktemp -d .nginx-test-XXXXXX)

cleanup() {
    docker rm -f "$name-backend" "$name-https" "$name-http" > /dev/null 2>&1 || true
    docker network rm "$name" > /dev/null 2>&1 || true
    rm -rf "$certs"
}
trap cleanup EXIT

check() {   # 이름, 기대한 값, 실제 값
    if [ "$2" != "$3" ]; then
        echo "실패: $1 (기대: $2, 실제: $3)"
        exit 1
    fi
    echo "통과: $1"
}

start() {   # 컨테이너 이름, /etc/letsencrypt에 넣을 폴더
    docker run -d --name "$1" --network "$name" -e DOMAIN=test.local \
        -v "$PWD/nginx:/etc/nginx/localfix:ro" \
        -v "$PWD/nginx/40-localfix.sh:/docker-entrypoint.d/40-localfix.sh:ro" \
        -v "$2:/etc/letsencrypt:ro" "$image" > /dev/null
    docker exec "$1" curl -s --retry 20 --retry-delay 1 --retry-connrefused -o /dev/null http://127.0.0.1/nginx-health \
        || { docker logs "$1"; exit 1; }
}

mkdir -p "$certs/live/test.local" "$certs/empty"
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj /CN=test.local \
    -keyout "$certs/live/test.local/privkey.pem" -out "$certs/live/test.local/fullchain.pem"

docker network create "$name" > /dev/null
# 받은 주소와 X-Forwarded-For를 그대로 돌려주는 가짜 백엔드
docker run -d --name "$name-backend" --network "$name" --network-alias backend "$image" sh -c \
    'echo "server { listen 8081; location / { return 200 \"\$request_uri \$http_x_forwarded_for\"; } }" > /etc/nginx/conf.d/default.conf; exec nginx -g "daemon off;"' > /dev/null

start "$name-https" "$PWD/$certs"
check "꾸민 X-Forwarded-For는 실제 접속 IP로 바뀐다" "/auth/login 127.0.0.1" \
    "$(docker exec "$name-https" curl -sk --retry 5 --retry-all-errors -f -H 'X-Forwarded-For: 1.2.3.4' https://127.0.0.1/api/auth/login)"
check "http는 https로 보낸다" "301 https://test.local/login" \
    "$(docker exec "$name-https" curl -s -o /dev/null -w '%{http_code} %{redirect_url}' http://127.0.0.1/login)"
check "화면 주소를 새로고침해도 열린다" "200" \
    "$(docker exec "$name-https" curl -sk -o /dev/null -w '%{http_code}' https://127.0.0.1/reports/1)"

start "$name-http" "$PWD/$certs/empty"
check "인증서가 없으면 준비 중 화면만 보인다" "503" \
    "$(docker exec "$name-http" curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1/api/auth/login)"
