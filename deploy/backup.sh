#!/usr/bin/env bash
# MySQL 전체 백업 → gzip 압축 → S3 백업 전용 버킷 업로드.
#
# 사전 조건:
#   - .env.prod에 BACKUP_S3_BUCKET_NAME이 있을 것. 사진 버킷(AWS_S3_BUCKET_NAME)과 다른 버킷을 쓴다
#     (권한 분리 + 수명 주기 규칙을 백업 목적에 맞게 독립적으로 설정하기 위함)
#   - 백업 버킷에 30일 만료 수명 주기 규칙을 걸어둘 것
#   - EC2 IAM Role에 이 버킷에 대한 s3:PutObject 권한이 있고, 서버에 AWS CLI가 있을 것
#   - docker-compose.prod.yml의 mysql 컨테이너가 떠 있을 것
#
# crontab 등록 예시 (매일 새벽 3시):
#   0 3 * * * /opt/localfix/deploy/backup.sh >> $HOME/localfix-backup.log 2>&1

set -euo pipefail

# cron은 홈 폴더에서 짧은 PATH로 실행하므로 저장소 폴더와 PATH를 직접 정한다
cd "$(dirname "${BASH_SOURCE[0]}")/.."
export PATH="$PATH:/usr/local/bin"

ENV_FILE=.env.prod
# 비밀값이 섞인 파일 전체를 실행하지 않고 필요한 값 하나만 읽는다
BACKUP_BUCKET="$(sed -n 's/^BACKUP_S3_BUCKET_NAME=//p' "$ENV_FILE" | tr -d "\"'\r")"
: "${BACKUP_BUCKET:?.env.prod에 BACKUP_S3_BUCKET_NAME이 필요합니다}"

TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
WORK_DIR="$(mktemp -d)"
DUMP_FILE="$WORK_DIR/localfix-${TIMESTAMP}.sql.gz"

cleanup() {
    rm -rf "$WORK_DIR"
}
trap cleanup EXIT

# 비밀번호는 mysql 컨테이너가 이미 가진 환경변수를 쓴다 (명령줄과 기록에 남지 않는다)
docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" exec -T mysql \
    sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" exec mysqldump --no-tablespaces -u"$MYSQL_USER" "$MYSQL_DATABASE"' \
    | gzip > "$DUMP_FILE"

aws s3 cp "$DUMP_FILE" "s3://$BACKUP_BUCKET/mysql/localfix-${TIMESTAMP}.sql.gz"

echo "백업 완료: s3://$BACKUP_BUCKET/mysql/localfix-${TIMESTAMP}.sql.gz"
