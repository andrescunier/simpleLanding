"""Country-aware legal & accounting reference lookup (official sources only)."""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Literal, Optional

from .models import Fact

Domain = Literal["legal", "accounting"]


@dataclass(frozen=True)
class OfficialRef:
    name: str
    url: str


@dataclass(frozen=True)
class RefEntry:
    domain: Domain
    topic: str
    title: str
    summary: str
    refs: tuple[OfficialRef, ...]
    keywords: tuple[str, ...]


# --- Argentina ---
_AR: list[RefEntry] = [
    RefEntry(
        domain="accounting",
        topic="iva",
        title="IVA — Impuesto al Valor Agregado (AR)",
        summary=(
            "En Argentina el IVA se rige por la Ley 23.349 y normas de ARCA/AFIP. "
            "Alícuotas generales históricas: 21% general, 10,5% reducida, 27% en algunos casos. "
            "Verificá siempre la alícuota vigente en la norma oficial antes de liquidar."
        ),
        refs=(
            OfficialRef("ARCA / AFIP — IVA", "https://www.afip.gob.ar/iva/"),
            OfficialRef("InfoLeg — Ley 23.349", "https://www.infoleg.gob.ar/"),
        ),
        keywords=("iva", "alicuota", "alícuota", "debito fiscal", "crédito fiscal", "factura a", "factura b"),
    ),
    RefEntry(
        domain="accounting",
        topic="monotributo",
        title="Monotributo (AR)",
        summary=(
            "Régimen simplificado para pequeños contribuyentes. Categorías, topes y cuotas "
            "se actualizan por ARCA/AFIP. No inventes categoría ni importe: consultá tabla vigente."
        ),
        refs=(
            OfficialRef("ARCA — Monotributo", "https://www.afip.gob.ar/monotributo/"),
        ),
        keywords=("monotributo", "monotributista", "categoria monotributo", "recategoriz"),
    ),
    RefEntry(
        domain="accounting",
        topic="iibb",
        title="Ingresos Brutos / Convenio Multilateral (AR)",
        summary=(
            "IIBB es provincial. Actividad en varias jurisdicciones → Convenio Multilateral (COMARB). "
            "Alícuotas y padrones dependen de la provincia / CM."
        ),
        refs=(
            OfficialRef("COMARB", "https://www.comarb.gob.ar/"),
            OfficialRef("AGIP CABA (ejemplo)", "https://www.agip.gob.ar/"),
        ),
        keywords=("iibb", "ingresos brutos", "convenio multilateral", "comarb", "padron"),
    ),
    RefEntry(
        domain="accounting",
        topic="factura_electronica",
        title="Factura electrónica / CAE (AR)",
        summary=(
            "Comprobantes electrónicos autorizados por ARCA/AFIP (CAE/CAEA). "
            "Tipos A/B/C/E/M según condición frente al IVA y operación."
        ),
        refs=(
            OfficialRef("ARCA — Factura electrónica", "https://www.afip.gob.ar/fe/"),
        ),
        keywords=("factura electronica", "factura electrónica", "cae", "caea", "comprobante"),
    ),
    RefEntry(
        domain="accounting",
        topic="retenciones",
        title="Retenciones y percepciones (AR)",
        summary=(
            "Retenciones/percepciones de IVA, Ganancias e IIBB según RG ARCA y fiscos provinciales. "
            "Sujeto, alícuota y certificado dependen del régimen aplicable."
        ),
        refs=(
            OfficialRef("ARCA — Retenciones", "https://www.afip.gob.ar/"),
        ),
        keywords=("retencion", "retención", "percepcion", "percepción", "sircar", "sire"),
    ),
    RefEntry(
        domain="accounting",
        topic="ganancias",
        title="Impuesto a las Ganancias (AR)",
        summary=(
            "Ley de Impuesto a las Ganancias y decretos reglamentarios. "
            "Personas humanas y sociedades tienen tratamientos distintos; usá tablas oficiales del período."
        ),
        refs=(
            OfficialRef("ARCA — Ganancias", "https://www.afip.gob.ar/gananciasYBienes/"),
            OfficialRef("InfoLeg", "https://www.infoleg.gob.ar/"),
        ),
        keywords=("ganancias", "impuesto a las ganancias", "bienes personales"),
    ),
    RefEntry(
        domain="legal",
        topic="contrato_compraventa",
        title="Contratos civiles/comerciales (AR)",
        summary=(
            "Código Civil y Comercial de la Nación (Ley 26.994) regula obligaciones y contratos. "
            "No redactes cláusulas abusivas; para B2C también aplica Ley de Defensa del Consumidor."
        ),
        refs=(
            OfficialRef("InfoLeg — CCyC", "https://www.infoleg.gob.ar/infolegInternet/anexos/235000-239999/235975/texact.htm"),
            OfficialRef("Ley 24.240 Defensa del Consumidor", "https://www.infoleg.gob.ar/"),
        ),
        keywords=("contrato", "compraventa", "clausula", "cláusula", "ccyc", "codigo civil"),
    ),
    RefEntry(
        domain="legal",
        topic="laboral",
        title="Derecho laboral (AR)",
        summary=(
            "Ley de Contrato de Trabajo 20.744 y CCT aplicables. "
            "Licencias, indemnizaciones y jornada dependen de CCT y reformas vigentes."
        ),
        refs=(
            OfficialRef("InfoLeg — LCT 20.744", "https://www.infoleg.gob.ar/"),
            OfficialRef("Argentina.gob.ar — Trabajo", "https://www.argentina.gob.ar/trabajo"),
        ),
        keywords=("laboral", "empleado", "indemnizacion", "indemnización", "despido", "cct", "sueldo"),
    ),
    RefEntry(
        domain="legal",
        topic="proteccion_datos",
        title="Protección de datos personales (AR)",
        summary=(
            "Ley 25.326 de Protección de los Datos Personales y AAIP. "
            "Bases de clientes/WhatsApp requieren bases legítimas y derechos ARCO."
        ),
        refs=(
            OfficialRef("AAIP", "https://www.argentina.gob.ar/aaip"),
            OfficialRef("Ley 25.326", "https://www.infoleg.gob.ar/"),
        ),
        keywords=("datos personales", "privacidad", "aaip", "habeas data", "arco"),
    ),
    RefEntry(
        domain="legal",
        topic="publicidad_redes",
        title="Publicidad y redes sociales (AR)",
        summary=(
            "Publicidad engañosa / abusiva: Ley 24.240 y normas de lealtad comercial. "
            "Influencers y ads deben ser claros sobre carácter publicitario. "
            "Contenido de la cuenta Simple no debe prometer precios ERP no verificados."
        ),
        refs=(
            OfficialRef("Defensa del Consumidor", "https://www.argentina.gob.ar/produccion/defensadelconsumidor"),
            OfficialRef("Ley 24.240", "https://www.infoleg.gob.ar/"),
        ),
        keywords=("publicidad", "influencer", "redes", "anuncio", "promocion", "promoción", "enganosa"),
    ),
    RefEntry(
        domain="legal",
        topic="sociedades",
        title="Sociedades (AR)",
        summary=(
            "Ley General de Sociedades 19.550 (y reformas). SRL/SA/SAS tienen requisitos distintos "
            "de constitución, administración y responsabilidad."
        ),
        refs=(
            OfficialRef("InfoLeg — LGS 19.550", "https://www.infoleg.gob.ar/"),
            OfficialRef("IGJ / registros provinciales", "https://www.argentina.gob.ar/"),
        ),
        keywords=("sociedad", "srl", "sa", "sas", "estatuto", "socio"),
    ),
]

_UY: list[RefEntry] = [
    RefEntry(
        domain="accounting",
        topic="iva",
        title="IVA (UY)",
        summary="IVA uruguayo administrado por DGI. Consultá tasas y regímenes vigentes en DGI.",
        refs=(OfficialRef("DGI Uruguay", "https://www.gub.uy/direccion-general-impositiva/"),),
        keywords=("iva", "dgi", "factura"),
    ),
    RefEntry(
        domain="legal",
        topic="contratos",
        title="Marco contractual (UY)",
        summary="Código Civil uruguayo y normas de defensa del consumidor. Citá fuentes oficiales gub.uy.",
        refs=(OfficialRef("IMPO / Normas", "https://www.impo.com.uy/"),),
        keywords=("contrato", "consumidor", "laboral"),
    ),
]

_CL: list[RefEntry] = [
    RefEntry(
        domain="accounting",
        topic="iva",
        title="IVA / SII (CL)",
        summary="IVA y facturación electrónica bajo el SII de Chile. Verificá tasas y documentos vigentes.",
        refs=(OfficialRef("SII Chile", "https://www.sii.cl/"),),
        keywords=("iva", "sii", "factura electronica", "boleta"),
    ),
    RefEntry(
        domain="legal",
        topic="contratos",
        title="Marco legal comercial (CL)",
        summary="Código Civil/Comercio chileno y SERNAC para B2C. No inventes normas; citá BCNor BCCh/LeyChile.",
        refs=(OfficialRef("Biblioteca del Congreso / LeyChile", "https://www.bcn.cl/leychile/"),),
        keywords=("contrato", "sernac", "laboral", "publicidad"),
    ),
]

_MX: list[RefEntry] = [
    RefEntry(
        domain="accounting",
        topic="iva",
        title="IVA / SAT (MX)",
        summary="IVA y CFDI bajo el SAT. Usa catálogos y tasas oficiales del ejercicio.",
        refs=(OfficialRef("SAT México", "https://www.sat.gob.mx/"),),
        keywords=("iva", "sat", "cfdi", "factura"),
    ),
    RefEntry(
        domain="legal",
        topic="contratos",
        title="Marco legal comercial (MX)",
        summary="Código de Comercio y PROFECO (B2C). Citá DOF / normas oficiales.",
        refs=(OfficialRef("DOF", "https://www.dof.gob.mx/"),),
        keywords=("contrato", "profeco", "publicidad", "datos personales"),
    ),
]

_ES: list[RefEntry] = [
    RefEntry(
        domain="accounting",
        topic="iva",
        title="IVA / AEAT (ES)",
        summary="IVA español (AEAT). Tipos general/reducido/superreducido según normativa vigente.",
        refs=(OfficialRef("AEAT", "https://sede.agenciatributaria.gob.es/"),),
        keywords=("iva", "aeat", "factura"),
    ),
    RefEntry(
        domain="legal",
        topic="contratos",
        title="Marco legal (ES)",
        summary="Código Civil/Comercio y normativa de consumidores (AECOSAN). Para ads, también LGPDC.",
        refs=(OfficialRef("BOE", "https://www.boe.es/"),),
        keywords=("contrato", "rgpd", "publicidad", "laboral"),
    ),
]

PACKS: dict[str, list[RefEntry]] = {
    "AR": _AR,
    "UY": _UY,
    "CL": _CL,
    "MX": _MX,
    "ES": _ES,
}


def _norm(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").lower().strip())


def lookup_refs(
    country_code: str,
    domain: Domain,
    query: str,
    *,
    limit: int = 5,
) -> list[RefEntry]:
    code = (country_code or "AR").upper()
    pack = PACKS.get(code) or PACKS["AR"]
    q = _norm(query)
    scored: list[tuple[int, RefEntry]] = []
    for e in pack:
        if e.domain != domain:
            continue
        score = 0
        if e.topic.replace("_", " ") in q:
            score += 10
        for kw in e.keywords:
            if kw in q:
                score += 3 + min(len(kw), 12) // 4
        if any(w in _norm(e.title) for w in q.split() if len(w) > 3):
            score += 1
        if score:
            scored.append((score, e))
    scored.sort(key=lambda x: x[0], reverse=True)
    if scored:
        return [e for _, e in scored[:limit]]
    # topic browse: return top domain entries for country
    return [e for e in pack if e.domain == domain][:limit]


def format_refs(
    entries: list[RefEntry],
    *,
    country_code: str,
    country_label: str,
    domain: Domain,
    query: str,
) -> str:
    dom_es = "legal" if domain == "legal" else "contable"
    if not entries:
        return (
            f"No tengo ficha {dom_es} indexada para «{query}» en {country_label} ({country_code}).\n"
            "No invento normas. Pedime el tema (IVA, contrato, laboral…) o lo derivo a investigación "
            f"solo con fuentes oficiales de {country_label}."
        )
    lines = [
        f"Referencias {dom_es} — *{country_label}* (`{country_code}`) para «{query}»:",
        "⚠️ Orientación operativa: verificá texto vigente en la fuente oficial antes de decidir.",
    ]
    for e in entries:
        lines.append(f"\n*{e.title}*")
        lines.append(e.summary)
        for r in e.refs:
            lines.append(f"• {r.name}: {r.url}")
    return "\n".join(lines)


def refs_as_facts(
    entries: list[RefEntry],
    *,
    country_code: str,
    domain: Domain,
) -> list[Fact]:
    facts: list[Fact] = []
    for e in entries:
        facts.append(
            Fact(
                source="country_refs",
                kind=f"{domain}_ref",
                name=e.title,
                status=country_code,
                raw={
                    "domain": domain,
                    "topic": e.topic,
                    "country": country_code,
                    "summary": e.summary,
                    "refs": [{"name": r.name, "url": r.url} for r in e.refs],
                },
            )
        )
    return facts


def country_rule_block(country_code: str, country_label: str) -> str:
    return (
        f"PAÍS DE LA CUENTA: {country_label} ({country_code}).\n"
        f"REGLA LEGAL/CONTABLE: toda norma, alícuota o cita debe ser de {country_label}. "
        "Si no hay fuente oficial del país, decí que no está confirmado. "
        "Nunca mezcles legislación de otro país."
    )
