#!/bin/bash
set -euo pipefail

MCP_KEY=$(grep -E '^MCP_API_KEY=' /opt/docker/secrets/mcp.env | cut -d= -f2- | tr -d '\r' || true)
OPENAI_KEY=$(grep -E '^OPENAI_API_KEY=' /opt/docker/secrets/media-understand.env | cut -d= -f2- | tr -d '\r' || true)
if [ -z "${OPENAI_KEY:-}" ]; then
  OPENAI_KEY=$(docker exec n8n printenv OPENAI_API_KEY 2>/dev/null | tr -d '\r' || true)
fi
EVO_KEY=$(grep -iE '^AUTHENTICATION_API_KEY=' /opt/docker/secrets/evolution.env | cut -d= -f2- | tr -d '\r' || true)
DB_URL=$(grep -E '^DATABASE_URL=' /opt/docker/secrets/simpledb.env | cut -d= -f2- | tr -d '\r' || true)
# normalize sqlalchemy URL for psycopg
DB_URL=${DB_URL/postgresql+psycopg2:\/\//postgresql:\/\/}
DB_URL=${DB_URL/postgresql+psycopg:\/\//postgresql:\/\/}

if [ -f /opt/docker/secrets/ops-gateway.env ]; then
  OPS_TOKEN=$(grep '^OPS_API_TOKEN=' /opt/docker/secrets/ops-gateway.env | cut -d= -f2- | tr -d '\r')
else
  OPS_TOKEN=$(openssl rand -hex 24)
fi

if [ -z "$MCP_KEY" ]; then
  echo "Missing MCP_API_KEY in /opt/docker/secrets/mcp.env"
  exit 1
fi
if [ -z "$DB_URL" ]; then
  DB_URL="postgresql://simpleuser:simplepass@pgbouncer:5432/simpledb"
fi

cat > /opt/docker/secrets/ops-gateway.env <<EOF
OPS_API_TOKEN=${OPS_TOKEN}
MCP_API_KEY=${MCP_KEY}
MCP_URL=https://mcp.cumar.com.ar/mcp
OPENAI_API_KEY=${OPENAI_KEY}
CLASSIFY_MODEL=gpt-4o-mini
OPS_AUDIT_DB=/data/ops_turns.db
DATABASE_URL=${DB_URL}
EVOLUTION_BASE_URL=http://evolution-api:8080
EVOLUTION_API_KEY=${EVO_KEY}
OPS_TZ=America/Argentina/Buenos_Aires
OPS_SEED_PHONES=5491100000001,5491100000002,5491100000003,5491170303709
OPS_ADMIN_PHONE=5491170303709
OPS_ADMIN_JID=5491170303709
OPS_ADMIN_EVOLUTION_INSTANCE=AGUSTO
OPS_LEAD_ALERT_COOLDOWN_HOURS=6
# Prefer same Docker network (content-agent-gateway); fallback host.docker.internal
CONTENT_GATEWAY_BASE=${CONTENT_GATEWAY_BASE:-http://content-agent-gateway:8787}
CONTENT_GATEWAY_KEY=${CONTENT_GATEWAY_KEY:-dev-secret}
CONTENT_GATEWAY_TIMEOUT=${CONTENT_GATEWAY_TIMEOUT:-30}
EOF
chmod 600 /opt/docker/secrets/ops-gateway.env
echo "Wrote /opt/docker/secrets/ops-gateway.env"
