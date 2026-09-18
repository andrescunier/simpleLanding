#!/bin/bash
set -euo pipefail

SRC_DIR="$(cd "$(dirname "$0")" && pwd)"
# When copied from /mnt/d, also sync to /opt/docker
DEPLOY_DIR="${DEPLOY_DIR:-/opt/docker/media-understand}"

mkdir -p "$DEPLOY_DIR"
rsync -a --delete \
  --exclude '.venv' \
  --exclude '__pycache__' \
  --exclude '*.pyc' \
  "$SRC_DIR/" "$DEPLOY_DIR/"

# Build secrets if missing
SECRET_FILE=/opt/docker/secrets/media-understand.env
if [ ! -f "$SECRET_FILE" ]; then
  EVO_KEY=$(grep -i '^AUTHENTICATION_API_KEY=' /opt/docker/secrets/evolution.env | cut -d= -f2- | tr -d '\r')
  OPENAI_KEY=$(docker exec n8n printenv OPENAI_API_KEY | tr -d '\r')
  MEDIA_TOKEN=$(openssl rand -hex 24)
  cat > "$SECRET_FILE" <<EOF
OPENAI_API_KEY=${OPENAI_KEY}
EVOLUTION_API_KEY=${EVO_KEY}
MEDIA_API_TOKEN=${MEDIA_TOKEN}
VISION_MODEL=gpt-4o-mini
EOF
  chmod 600 "$SECRET_FILE"
  echo "Created $SECRET_FILE"
else
  echo "Using existing $SECRET_FILE"
  MEDIA_TOKEN=$(grep '^MEDIA_API_TOKEN=' "$SECRET_FILE" | cut -d= -f2-)
fi

# Expose token to n8n for convenience (append if missing)
if ! docker exec n8n printenv MEDIA_UNDERSTAND_TOKEN >/dev/null 2>&1; then
  echo "NOTE: set MEDIA_UNDERSTAND_TOKEN in n8n env to: (see secret file)"
fi

cd "$DEPLOY_DIR"
docker compose build
docker compose up -d
sleep 3
docker compose ps
echo '--- health ---'
docker exec n8n wget -qO- http://media-understand:8089/health
echo
echo "MEDIA_API_TOKEN=${MEDIA_TOKEN}"
