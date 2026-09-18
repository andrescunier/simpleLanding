"""Resolve account country/locale for legal & accounting refs."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

from . import db

# timezone / currency → ISO country when country_code missing
_TZ_HINTS = {
    "america/argentina": "AR",
    "america/buenos_aires": "AR",
    "america/cordoba": "AR",
    "america/mendoza": "AR",
    "america/montevideo": "UY",
    "america/santiago": "CL",
    "america/sao_paulo": "BR",
    "america/mexico_city": "MX",
    "europe/madrid": "ES",
    "america/bogota": "CO",
    "america/lima": "PE",
}

_CURRENCY_HINTS = {
    "ARS": "AR",
    "UYU": "UY",
    "CLP": "CL",
    "BRL": "BR",
    "MXN": "MX",
    "EUR": "ES",
    "COP": "CO",
    "PEN": "PE",
}

_LABELS = {
    "AR": "Argentina",
    "UY": "Uruguay",
    "CL": "Chile",
    "BR": "Brasil",
    "MX": "México",
    "ES": "España",
    "CO": "Colombia",
    "PE": "Perú",
}


@dataclass
class AccountCountry:
    account_id: str
    country_code: str  # ISO-3166 alpha-2
    label: str
    currency: Optional[str] = None
    timezone: Optional[str] = None
    source: str = "default"


def resolve_account_country(account_id: str) -> AccountCountry:
    with db.connect() as conn:
        row = conn.execute(
            """
            SELECT id::text AS account_id, slug, country_code, default_currency, timezone
            FROM public.simple_accounts
            WHERE id = %s::uuid
            LIMIT 1
            """,
            (account_id,),
        ).fetchone()
    if not row:
        return AccountCountry(
            account_id=account_id,
            country_code="AR",
            label="Argentina",
            source="fallback",
        )
    d = dict(row)
    code = (d.get("country_code") or "").strip().upper()
    source = "country_code"
    if not code:
        tz = (d.get("timezone") or "").strip().lower().replace(" ", "_")
        for hint, c in _TZ_HINTS.items():
            if hint in tz:
                code = c
                source = "timezone"
                break
    if not code:
        cur = (d.get("default_currency") or "").strip().upper()
        code = _CURRENCY_HINTS.get(cur, "")
        if code:
            source = "currency"
    if not code:
        code = "AR"
        source = "default"
    return AccountCountry(
        account_id=d["account_id"],
        country_code=code,
        label=_LABELS.get(code, code),
        currency=(d.get("default_currency") or None),
        timezone=(d.get("timezone") or None),
        source=source,
    )
