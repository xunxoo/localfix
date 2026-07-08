# EC2 배포 가이드

LocalFix 백엔드를 EC2 단일 인스턴스에 배포하기 위한 초기 세팅 절차. Phase 0(키 재발급, AWS 가입, 도메인 확보)가 끝난 뒤 진행한다.

## 1. 보안 그룹(SG) 규칙

| 방향 | 포트 | 프로토콜 | 소스 | 용도 |
|------|------|----------|------|------|
| 인바운드 | 22 | TCP | 관리자 IP만 (0.0.0.0/0 금지) | SSH |
| 인바운드 | 80 | TCP | 0.0.0.0/0 | HTTP → HTTPS 리다이렉트 |
| 인바운드 | 443 | TCP | 0.0.0.0/0 | HTTPS (Nginx) |
| 아웃바운드 | 전체 | 전체 | 0.0.0.0/0 | 기본값 유지 (Gemini/Kakao API 호출용) |

3306(MySQL), 8081(백엔드)은 SG에 열지 않는다 — `docker-compose.yml`이 이미 3306은 컨테이너 내부망에만, 8081은 `127.0.0.1`에만 바인딩하므로 SG 레벨에서도 이중으로 막는 것.

## 2. IAM Role (EC2 인스턴스 프로파일)

자격증명을 코드/환경변수로 넘기지 않기 위해 EC2에 아래 정책을 가진 Role을 연결한다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadAppSecrets",
      "Effect": "Allow",
      "Action": ["ssm:GetParameter", "ssm:GetParameters"],
      "Resource": "arn:aws:ssm:ap-northeast-2:<ACCOUNT_ID>:parameter/localfix/prod/*"
    },
    {
      "Sid": "ImageBucketAccess",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::<IMAGE_BUCKET_NAME>/*"
    },
    {
      "Sid": "BackupBucketUpload",
      "Effect": "Allow",
      "Action": ["s3:PutObject"],
      "Resource": "arn:aws:s3:::<BACKUP_BUCKET_NAME>/*"
    }
  ]
}
```

이미지 버킷과 백업 버킷은 반드시 분리한다 (권한 범위와 수명 주기 규칙이 다름 — 백업 버킷은 30일 만료 규칙을 건다).

## 3. SSM Parameter Store 등록

`scripts/load-env.sh`가 읽는 파라미터 목록 (모두 `SecureString`, 접두사 `/localfix/prod/`):

| 파라미터 이름 | 값 |
|---|---|
| `db-password` | MySQL `localfix` 계정 비밀번호 |
| `jwt-secret` | `openssl rand -base64 64` |
| `gemini-api-key` | Gemini API 키 (재발급본) |
| `kakao-rest-api-key` | Kakao REST API 키 (재발급본) |
| `admin-signup-code` | 관리자 가입 코드 |
| `cors-allowed-origins` | 실제 서비스 도메인 (예: `https://localfix.example.com`) |
| `s3-bucket-name` | 이미지 업로드 버킷 이름 |
| `aws-region` | 예: `ap-northeast-2` |

등록 예시:

```bash
aws ssm put-parameter --name /localfix/prod/db-password --type SecureString --value '<값>'
```

## 4. 인스턴스 초기 세팅

```bash
sudo yum update -y
sudo yum install -y docker git
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user   # 재로그인 필요

# docker compose plugin
sudo curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64 \
  -o /usr/libexec/docker/cli-plugins/docker-compose
sudo chmod +x /usr/libexec/docker/cli-plugins/docker-compose

git clone <repo-url> /opt/localfix
cd /opt/localfix
./scripts/load-env.sh
docker compose up -d
```

## 5. TLS 인증서 (certbot)

Nginx가 컨테이너 밖(호스트)에서 80/443을 직접 서빙하는 구성 기준:

```bash
sudo yum install -y certbot python3-certbot-nginx
sudo certbot --nginx -d <도메인> -m <이메일> --agree-tos --no-eff-email
```

`deploy/nginx.conf`의 `__DOMAIN__` 부분을 실제 도메인으로 치환한 뒤 `/etc/nginx/conf.d/`에 배치하고 `sudo systemctl reload nginx`. certbot이 자동 갱신 cron/systemd timer를 등록해준다.

## 6. DB 백업

`deploy/backup.sh` 참고 — crontab에 매일 새벽 실행 등록:

```bash
crontab -e
# 0 3 * * * /opt/localfix/deploy/backup.sh >> /var/log/localfix-backup.log 2>&1
```

## 7. 배포 확인

- `curl -I https://<도메인>/api/auth/login` → 405 또는 401 (GET 미허용/미인증) — 502가 아니면 Nginx→backend 프록시는 정상
- `docker compose logs -f backend` 로 Flyway 마이그레이션 로그 확인 (V1/V2 적용 여부)
- `/swagger-ui`, `/v3/api-docs` → 404 확인 (prod 프로필에서 차단됨)
