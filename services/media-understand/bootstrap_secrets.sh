#!/bin/bash
set -euo pipefail

EVO_KEY=$(grep -i '^AUTHENTICATION_API_KEY=' /opt/docker/secrets/evolution.env | cut -d= -f2- | tr -d '\r')
OPENAI_KEY=$(docker exec n8n printenv OPENAI_API_KEY | tr -d '\r')
MEDIA_TOKEN=$(openssl rand -hex 24)

if [ -z "$EVO_KEY" ] || [ -z "$OPENAI_KEY" ]; then
  echo "Missing keys: evo=${#EVO_KEY} openai=${#OPENAI_KEY}"
  exit 1
fi

cat > /opt/docker/secrets/media-understand.env <<EOF
OPENAI_API_KEY=${OPENAI_KEY}
EVOLUTION_API_KEY=${EVO_KEY}
MEDIA_API_TOKEN=${MEDIA_TOKEN}
VISION_MODEL=gpt-4o-mini
EOF
chmod 600 /opt/docker/secrets/media-understand.env

if [ -f /opt/docker/secrets/n8n-secrets.env ]; then
  if ! grep -q '^MEDIA_UNDERSTAND_TOKEN=' /opt/docker/secrets/n8n-secrets.env; then
    printf '\nMEDIA_UNDERSTAND_TOKEN=%s\nMEDIA_UNDERSTAND_BASE=http://media-understand:8089\n' "$MEDIA_TOKEN" >> /opt/docker/secrets/n8n-secrets.env
  else
    # refresh token to match
    sed -i "s|^MEDIA_UNDERSTAND_TOKEN=.*|MEDIA_UNDERSTAND_TOKEN=${MEDIA_TOKEN}|" /opt/docker/secrets/n8n-secrets.env
  fi
fi

echo "secrets ok token=${MEDIA_TOKEN}"
cd /opt/docker/media-understand
docker compose up -d --force-recreate
sleep 3
docker exec n8n wget -qO- http://media-understand:8089/health
echo
