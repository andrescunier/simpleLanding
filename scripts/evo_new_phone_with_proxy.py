#!/usr/bin/env python3
"""
Alta de teléfono nuevo en Evolution CON proxy (antes del QR).

Uso (WSL/root):
  export EVO_INSTANCE=BOTNUEVO
  export PROXY_HOST=x.x.x.x
  export PROXY_PORT=1080
  export PROXY_PROTOCOL=socks5   # http|https|socks4|socks5
  export PROXY_USER=user         # opcional
  export PROXY_PASS=pass         # opcional
  python3 scripts/evo_new_phone_with_proxy.py

Flujo:
  1) crea instancia (si no existe)
  2) aplica settings anti-caída
  3) setea proxy y lo valida
  4) pide QR (base64) para escanear
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import urllib.parse


def sh(cmd, check=True):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if check and r.returncode != 0:
        raise RuntimeError((r.stderr or r.stdout)[:4000])
    return (r.stdout or "").strip()


def evo_key() -> str:
    env_path = os.environ.get("EVOLUTION_ENV", "/opt/docker/secrets/evolution.env")
    return re.search(
        r"AUTHENTICATION_API_KEY=(.+)",
        open(env_path, encoding="utf-8").read(),
    ).group(1).strip()


def evo(method: str, path: str, body=None):
    js = f"""
const body={json.dumps(body)};
const opts={{method:{json.dumps(method)}, headers:{{apikey:process.env.E,'Content-Type':'application/json'}}}};
if(body!==null) opts.body=JSON.stringify(body);
fetch('http://evolution-api:8080'+{json.dumps(path)}, opts)
  .then(async r=>console.log(JSON.stringify({{status:r.status, body:await r.text()}})))
  .catch(e=>console.log(JSON.stringify({{status:0, body:String(e)}})));
"""
    open("/tmp/evo_np.js", "w").write(js)
    sh(["docker", "cp", "/tmp/evo_np.js", "n8n:/tmp/evo_np.js"])
    return json.loads(sh(["docker", "exec", "-e", f"E={evo_key()}", "n8n", "node", "/tmp/evo_np.js"]))


def main() -> int:
    name = (os.environ.get("EVO_INSTANCE") or "").strip()
    host = (os.environ.get("PROXY_HOST") or "").strip()
    port = (os.environ.get("PROXY_PORT") or "").strip()
    protocol = (os.environ.get("PROXY_PROTOCOL") or "socks5").strip().lower()
    user = (os.environ.get("PROXY_USER") or "").strip()
    password = (os.environ.get("PROXY_PASS") or "").strip()

    if not name:
        print("Falta EVO_INSTANCE", file=sys.stderr)
        return 2
    if not host or not port:
        print("Faltan PROXY_HOST / PROXY_PORT", file=sys.stderr)
        return 2
    if protocol not in ("http", "https", "socks4", "socks5"):
        print("PROXY_PROTOCOL inválido", file=sys.stderr)
        return 2

    enc = urllib.parse.quote(name)
    print(f"== instancia {name} ==")

    # 1) create if missing
    st = evo("GET", f"/instance/connectionState/{enc}")
    if st.get("status") == 404 or "does not exist" in (st.get("body") or "").lower():
        print("creando instancia…")
        created = evo(
            "POST",
            "/instance/create",
            {
                "instanceName": name,
                "integration": "WHATSAPP-BAILEYS",
                "qrcode": True,
            },
        )
        print("create", created.get("status"), created.get("body")[:400])
    else:
        print("ya existe", st.get("status"), st.get("body")[:200])

    # 2) settings
    settings = evo(
        "POST",
        f"/settings/set/{enc}",
        {
            "rejectCall": True,
            "msgCall": "Solo mensajes por favor",
            "groupsIgnore": True,
            "alwaysOnline": True,
            "readMessages": False,
            "readStatus": False,
            "syncFullHistory": False,
        },
    )
    print("settings", settings.get("status"), settings.get("body")[:250])

    # 3) proxy BEFORE QR (importante)
    proxy_body = {
        "enabled": True,
        "proxyHost": host,
        "proxyPort": str(port),
        "proxyProtocol": protocol,
    }
    if user:
        proxy_body["proxyUsername"] = user
    if password:
        proxy_body["proxyPassword"] = password

    # algunos builds aceptan host/port además de proxyHost/proxyPort
    proxy_body_alt = {
        "enabled": True,
        "host": host,
        "port": str(port),
        "protocol": protocol,
        "username": user or None,
        "password": password or None,
    }
    proxy_body_alt = {k: v for k, v in proxy_body_alt.items() if v is not None}

    prox = evo("POST", f"/proxy/set/{enc}", proxy_body)
    print("proxy_set", prox.get("status"), prox.get("body")[:500])
    if prox.get("status", 0) >= 400:
        print("reintento con schema host/port…")
        prox = evo("POST", f"/proxy/set/{enc}", proxy_body_alt)
        print("proxy_set_alt", prox.get("status"), prox.get("body")[:500])

    find = evo("GET", f"/proxy/find/{enc}")
    print("proxy_find", find.get("status"), find.get("body")[:500])

    # 4) QR
    conn = evo("GET", f"/instance/connect/{enc}")
    print("connect", conn.get("status"))
    body = conn.get("body") or ""
    # no volcar QR enorme completo
    if "base64" in body.lower():
        print("QR: OK (base64 presente). Escaneá con el teléfono NUEVO.")
        # guardar png/txt local si viene data url
        try:
            payload = json.loads(body)
            b64 = payload.get("base64") or payload.get("qrcode", {}).get("base64")
            if b64:
                open(f"/tmp/{name}_qr.txt", "w").write(b64)
                print(f"QR guardado en /tmp/{name}_qr.txt")
        except Exception:
            pass
    else:
        print(body[:600])

    print("\nChecklist:")
    print("- 1 teléfono = 1 instancia")
    print("- no abrir WhatsApp Web en ese chip mientras Evolution esté open")
    print("- proxy residencial AR (mejor IP fija que rotativa)")
    print("- si Evolution dice Invalid proxy: probar socks5 estático o http con auth")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
