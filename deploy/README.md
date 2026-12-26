# EC2 배포 가이드

서버 한 대에 `docker-compose.prod.yml`로 nginx(빌드한 프론트 포함), 백엔드, MySQL을 띄웁니다. 밖에서는 nginx(80, 443)만 접속됩니다.

## 1. AWS 준비

**보안 그룹**: 인바운드는 80, 443(전체)과 22(관리자 IP만)만 엽니다. 3306과 8081은 열지 않습니다.

**S3 버킷 2개**: 신고 사진용과 DB 백업용을 따로 만듭니다. 백업 버킷에는 30일 만료 규칙을 겁니다.

**IAM Role**: 아래 정책을 가진 Role을 EC2에 연결합니다. 액세스 키를 서버에 두지 않습니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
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

**인스턴스 메타데이터의 홉 제한(hop limit)을 2로** 둡니다. 1이면 컨테이너 안의 백엔드가 IAM Role을 받지 못해 사진 업로드가 실패합니다.

## 2. 서버 준비

- Docker, Docker Compose 플러그인(buildx 포함), git, AWS CLI, certbot을 설치합니다.
- 컨테이너 한도의 합은 1.25GB라 2GB 서버에서 돕니다. 빌드는 메모리를 더 쓰므로 스왑을 2GB쯤 잡습니다.
- 도메인의 A 레코드를 서버 IP로 연결합니다. IPv4로만 받으므로 AAAA 레코드는 만들지 않습니다.

```bash
git clone <저장소 주소> /opt/localfix
cd /opt/localfix
cp .env.prod.example .env.prod   # 값을 채웁니다. 저장소에 올리지 않습니다
chmod 600 .env.prod
```

## 3. 켜기

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

새 버전을 올릴 때도 새 코드를 받고 같은 명령을 다시 실행합니다. 테이블은 백엔드가 켜질 때 Flyway가 만듭니다.

## 4. 인증서 (처음 한 번)

인증서가 없으면 nginx는 "준비하고 있어요"만 보여줍니다. 비밀번호가 암호화 없이 오가지 않게 하기 위해서입니다. 켠 상태에서 인증서를 받습니다.

```bash
sudo certbot certonly --webroot -w /var/www/certbot -d <도메인> \
  --deploy-hook "docker compose -f /opt/localfix/docker-compose.prod.yml --env-file /opt/localfix/.env.prod restart nginx"
```

`--deploy-hook`이 nginx를 다시 켜서 바로 https로 바뀌고, http는 https로 보냅니다. 갱신할 때도 같은 명령이 자동으로 실행됩니다. certbot 자동 갱신(systemd timer나 cron)이 켜져 있는지 확인합니다.

이미 `/etc/letsencrypt/live/<도메인>/`에 인증서가 있으면 이 단계 없이 3번에서 바로 https로 켜집니다.

## 5. DB 백업

`deploy/backup.sh`가 `.env.prod`의 `BACKUP_S3_BUCKET_NAME` 버킷에 올립니다. 손으로 한 번 실행해 본 뒤 등록합니다.

```bash
crontab -e
# 0 3 * * * /opt/localfix/deploy/backup.sh >> $HOME/localfix-backup.log 2>&1
```

## 6. 확인

- `docker compose -f docker-compose.prod.yml --env-file .env.prod ps`: 셋 다 healthy
- `curl -I http://<도메인>`: 301로 https 주소
- `curl -i https://<도메인>/api/notices`: 401 (502가 아니면 nginx와 백엔드가 이어진 것입니다)
- 로그인한 뒤 신고 사진 올리기: S3와 IAM Role 확인

끄려면 `up -d --build` 대신 `down`을 씁니다. `-v`를 붙이면 DB까지 지워지니 붙이지 않습니다.
