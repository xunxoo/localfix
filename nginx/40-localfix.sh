#!/bin/sh
# nginx 컨테이너가 켜질 때 실행된다. 인증서가 있으면 https 설정, 없으면 준비 중 설정을 고른다.
set -eu

if [ -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ]; then
    site=https
else
    site=http
    echo "$DOMAIN 인증서가 없어 준비 중 화면만 보여준다. 인증서를 받은 뒤 nginx를 다시 켠다 (deploy/README.md)"
fi

envsubst '$DOMAIN' < "/etc/nginx/localfix/$site.conf.template" > /etc/nginx/conf.d/default.conf
