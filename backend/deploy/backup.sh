#!/usr/bin/env bash
# MySQL 전체 백업 → gzip 압축 → S3 백업 전용 버킷 업로드.
#
# 사전 조건:
#   - 이미지 업로드 버킷(AWS_S3_BUCKET_NAME)과는 별도의 백업 전용 버킷을 사용할 것
#     (권한 분리 + 수명 주기 규칙을 백업 목적에 맞게 독립적으로 설정하기 위함)
#   - 해당 백업 버킷에 30일 만료 수명 주기 규칙을 걸어둘 것 (S3 콘솔 또는 Terraform 등으로 사전 설정)
#   - EC2 인스턴스 IAM Role에 이 버킷에 대한 s3:PutObject 권한이 있을 것
#   - docker compose로 mysql 컨테이너가 떠 있는 상태에서 실행
#
# crontab 등록 예시 (매일 새벽 3시):
#   0 3 * * * /opt/localfix/deploy/backup.sh >> /var/log/localfix-backup.log 2>&1

set -euo pipefail

BACKUP_BUCKET="${BACKUP_S3_BUCKET_NAME:?BACKUP_S3_BUCKET_NAME 환경변수가 필요합니다}"
DB_NAME="localfix"
DB_USER="localfix"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
WORK_DIR="$(mktemp -d)"
DUMP_FILE="$WORK_DIR/${DB_NAME}-${TIMESTAMP}.sql.gz"

cleanup() {
    rm -rf "$WORK_DIR"
}
trap cleanup EXIT

docker compose exec -T mysql \
    mysqldump -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" \
    | gzip > "$DUMP_FILE"

aws s3 cp "$DUMP_FILE" "s3://$BACKUP_BUCKET/mysql/${DB_NAME}-${TIMESTAMP}.sql.gz"

echo "백업 완료: s3://$BACKUP_BUCKET/mysql/${DB_NAME}-${TIMESTAMP}.sql.gz"
