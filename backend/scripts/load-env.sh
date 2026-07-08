#!/usr/bin/env bash
# EC2 부팅/배포 스크립트에서 실행 — SSM Parameter Store의 SecureString 파라미터들을
# docker compose가 env_file로 읽을 .env 파일로 만든다.
#
# 사전 조건:
#   - EC2 인스턴스에 아래 파라미터들을 읽을 수 있는 IAM Role이 연결되어 있을 것
#     (정책 예: ssm:GetParameter on arn:aws:ssm:<region>:<account-id>:parameter/localfix/prod/*)
#   - 아래 이름으로 SSM Parameter Store(SecureString)에 값이 등록되어 있을 것
#
# 사용법: ./scripts/load-env.sh 실행 후 docker compose up -d

set -euo pipefail

PARAM_PREFIX="/localfix/prod"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="$SCRIPT_DIR/../.env"

get_param() {
    aws ssm get-parameter \
        --name "$PARAM_PREFIX/$1" \
        --with-decryption \
        --query 'Parameter.Value' \
        --output text
}

cat > "$ENV_FILE" <<EOF
DB_PASSWORD=$(get_param db-password)
JWT_SECRET=$(get_param jwt-secret)
GEMINI_API_KEY=$(get_param gemini-api-key)
KAKAO_REST_API_KEY=$(get_param kakao-rest-api-key)
ADMIN_SIGNUP_CODE=$(get_param admin-signup-code)
CORS_ALLOWED_ORIGINS=$(get_param cors-allowed-origins)
AWS_S3_BUCKET_NAME=$(get_param s3-bucket-name)
AWS_REGION=$(get_param aws-region)
EOF

chmod 600 "$ENV_FILE"
echo "환경 변수 파일을 생성했습니다: $ENV_FILE"
