#!/bin/bash
set -euo pipefail

SRC_DIR="$(cd "$(dirname "$0")" && pwd)"
DEPLOY_DIR="${DEPLOY_DIR:-/opt/docker/ops-gateway}"

mkdir -p "$DEPLOY_DIR" /opt/docker/secrets
rsync -a --delete \
  --exclude '.venv' \
  --exclude '__pycache__' \
  --exclude '*.pyc' \
  --exclude 'tests' \
  "$SRC_DIR/" "$DEPLOY_DIR/"

# Refresh secrets (keeps OPS_API_TOKEN if present)
bash "$SRC_DIR/bootstrap_secrets.sh"
SECRET_FILE=/opt/docker/secrets/ops-gateway.env

# Ensure n8n knows about the gateway
OPS_TOKEN=$(grep '^OPS_API_TOKEN=' "$SECRET_FILE" | cut -d= -f2- | tr -d '\r')
if [ -f /opt/docker/secrets/n8n-secrets.env ]; then
  if ! grep -q '^OPS_GATEWAY_TOKEN=' /opt/docker/secrets/n8n-secrets.env; then
    printf '\nOPS_GATEWAY_TOKEN=%s\nOPS_GATEWAY_BASE=http://ops-gateway:8091\nOPS_GATEWAY_ENABLED=true\n' "$OPS_TOKEN" >> /opt/docker/secrets/n8n-secrets.env
  else
    sed -i "s|^OPS_GATEWAY_TOKEN=.*|OPS_GATEWAY_TOKEN=${OPS_TOKEN}|" /opt/docker/secrets/n8n-secrets.env
    if ! grep -q '^OPS_GATEWAY_BASE=' /opt/docker/secrets/n8n-secrets.env; then
      printf 'OPS_GATEWAY_BASE=http://ops-gateway:8091\n' >> /opt/docker/secrets/n8n-secrets.env
    fi
    if ! grep -q '^OPS_GATEWAY_ENABLED=' /opt/docker/secrets/n8n-secrets.env; then
      printf 'OPS_GATEWAY_ENABLED=true\n' >> /opt/docker/secrets/n8n-secrets.env
    fi
  fi
fi

cd "$DEPLOY_DIR"
docker compose build
docker compose up -d
sleep 3
docker compose ps
echo '--- health ---'
docker exec n8n wget -qO- http://ops-gateway:8091/health || true
echo
echo "OPS_API_TOKEN=${OPS_TOKEN}"
