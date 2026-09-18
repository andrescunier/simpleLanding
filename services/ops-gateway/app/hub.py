"""Staff hub: roster, mentions, group silence, reply prefixes."""
from __future__ import annotations

import re
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Optional


ANDI_PHONE_INSTANCE = "ANDI PHONE"

# slug / mention → simple_agents slug when it exists on the tenant
AGENT_SLUG_ALIASES = {
    "sofia": "redes-sociales",
    "sofía": "redes-sociales",
    "redes": "redes-sociales",
    "contenido": "redes-sociales",
}


@dataclass(frozen=True)
class HubActor:
    id: str
    display: str
    aliases: tuple[str, ...]
    bot: str
    prefix: str
    in_route: bool = False  # True = persona in hub, backend still Augusto/ops


ROSTER: tuple[HubActor, ...] = (
    HubActor("augusto", "Augusto", ("augusto", "agusto"), "augusto", "Augusto dice:"),
    HubActor("sofia", "Sofía", ("sofia", "sofía"), "augusto", "Sofía dice:"),
    HubActor(
        "andi",
        "Andi",
        ("andi", "andy"),
        "augusto",
        "Andi dice:",
        in_route=True,
    ),
    HubActor(
        "brainiac",
        "Brainiac",
        ("brainiac", "braniac"),
        "augusto",
        "Brainiac dice:",
        in_route=True,
    ),
    HubActor(
        "francisco",
        "Francisco",
        ("francisco",),
        "francisco",
        "Francisco dice:",
        in_route=True,
    ),
    HubActor(
        "hermes",
        "Hermes",
        ("hermes",),
        "augusto",
        "Hermes dice:",
        in_route=True,
    ),
    HubActor(
        "mateo",
        "Mateo",
        ("mateo",),
        "augusto",
        "Mateo dice:",
        in_route=True,
    ),
    HubActor(
        "nicolas",
        "Nicolás",
        ("nicolas", "nicolás"),
        "augusto",
        "Nicolás dice:",
        in_route=True,
    ),
    HubActor(
        "tomas",
        "Tomás",
        ("tomas", "tomás"),
        "augusto",
        "Tomás dice:",
        in_route=True,
    ),
    HubActor(
        "clara",
        "Clara",
        ("clara",),
        "augusto",
        "Clara dice:",
        in_route=True,
    ),
    HubActor(
        "maria",
        "María Eugenia",
        ("maria", "maría", "maria eugenia", "maría eugenia"),
        "augusto",
        "María Eugenia dice:",
        in_route=True,
    ),
    HubActor(
        "frederick",
        "Frederick",
        ("frederick", "taylor", "fred"),
        "augusto",
        "Frederick dice:",
        in_route=True,
    ),
    HubActor(
        "maslow",
        "Maslow",
        ("maslow",),
        "augusto",
        "Maslow dice:",
        in_route=True,
    ),
    HubActor(
        "norma",
        "Norma",
        ("norma", "fiscal", "cumplimiento"),
        "augusto",
        "Norma dice:",
        in_route=True,
    ),
    HubActor(
        "ciro",
        "Ciro",
        ("ciro", "cierre", "comercial"),
        "augusto",
        "Ciro dice:",
        in_route=True,
    ),
    HubActor(
        "vera",
        "Vera",
        ("vera",),
        "augusto",
        "Vera dice:",
        in_route=True,
    ),
    HubActor(
        "eli",
        "Eli",
        ("eli", "goldratt", "restriccion", "restricción", "toc"),
        "augusto",
        "Eli dice:",
        in_route=True,
    ),
    HubActor(
        "nidia",
        "Nidia",
        ("nidia", "cx"),
        "augusto",
        "Nidia dice:",
        in_route=True,
    ),
)

def _fold(text: str) -> str:
    raw = (text or "").strip().lower()
    return (
        raw.replace("á", "a")
        .replace("é", "e")
        .replace("í", "i")
        .replace("ó", "o")
        .replace("ú", "u")
        .replace("ü", "u")
    )


def _rebuild_alias_map() -> dict[str, HubActor]:
    out: dict[str, HubActor] = {}
    for actor in ROSTER:
        out[_fold(actor.id)] = actor
        for al in actor.aliases:
            out[_fold(al)] = actor
    return out


ALIAS_TO_ACTOR = _rebuild_alias_map()

_MENTION_NAMES = "|".join(
    sorted({re.escape(a) for actor in ROSTER for a in (actor.id, *actor.aliases)}, key=len, reverse=True)
)
MENTION_RE = re.compile(
    rf"^\s*(?:@)?({_MENTION_NAMES})(?:\s+eugenia)?\s*[,:]\s*(.+)$",
    re.I | re.S,
)
# "@sofia ..." en cualquier posición (estilo WhatsApp). El @ evita falsos positivos
# con aliases que son palabras comunes (cierre, fiscal, cx...).
AT_MENTION_RE = re.compile(
    rf"(?<![\w@])@({_MENTION_NAMES})(?:\s+eugenia)?(?![\w])",
    re.I,
)
# Vocativo al final: "... qué opinás, Sofía?" (exige coma para no confundir con texto normal).
TRAILING_VOCATIVE_RE = re.compile(
    rf",\s*(?:@)?({_MENTION_NAMES})(?:\s+eugenia)?\s*([?!.…]*)\s*$",
    re.I,
)
USE_SHORT_RE = re.compile(
    rf"^\s*(?:usar|activ[ae])\s+(?:agente\s+)?(?:@)?({_MENTION_NAMES})(?:\s+eugenia)?\s*$",
    re.I,
)


def roster_public() -> list[dict[str, object]]:
    return [
        {
            "id": a.id,
            "name": a.display,
            "bot": a.bot,
            "in_route": a.in_route,
            "aliases": list(a.aliases),
        }
        for a in ROSTER
    ]


def resolve_actor(token: str | None) -> Optional[HubActor]:
    if not token:
        return None
    return ALIAS_TO_ACTOR.get(_fold(token))


def parse_mention(text: str) -> tuple[Optional[HubActor], str]:
    """If the message addresses ONE actor, return (actor, remainder).

    Formas aceptadas: "Sofía, ..." / "sofia: ..." / "@augusto ..." (al inicio o en
    medio) / "..., Norma?". Si menciona a dos o más actores distintos no hay
    destinatario único y se devuelve (None, texto) para que opine la mesa.
    """
    t = (text or "").strip()
    m = MENTION_RE.match(t)
    if m:
        actor = resolve_actor(m.group(1))
        rest = (m.group(2) or "").strip()
        if actor:
            return actor, rest or t

    at_hits = [resolve_actor(x) for x in AT_MENTION_RE.findall(t)]
    at_actors = [a for a in at_hits if a is not None]
    if at_actors:
        distinct = {a.id for a in at_actors}
        if len(distinct) > 1:
            return None, t
        rest = AT_MENTION_RE.sub("", t)
        rest = re.sub(r"\s{2,}", " ", rest).strip(" ,:;")
        return at_actors[0], rest or t

    mv = TRAILING_VOCATIVE_RE.search(t)
    if mv:
        actor = resolve_actor(mv.group(1))
        if actor:
            rest = t[: mv.start()].strip()
            punct = (mv.group(2) or "").strip()
            rest = f"{rest}{punct}" if rest else punct
            return actor, rest or t
    return None, t


def parse_use_short(text: str) -> Optional[HubActor]:
    m = USE_SHORT_RE.match((text or "").strip())
    if not m:
        return None
    return resolve_actor(m.group(1))


def prefix_reply(text: str, *, actor: Optional[HubActor], is_group: bool) -> str:
    body = (text or "").strip()
    if not body or not is_group or actor is None:
        return body
    head = actor.prefix.rstrip(":")
    if re.match(rf"^\s*{re.escape(head)}\s*dice\s*:", body, flags=re.I):
        return body
    if body.lower().startswith(actor.prefix.lower()):
        return body
    return f"{actor.prefix}\n{body}"


def group_session_key(group_jid: str) -> str:
    digits = re.sub(r"\D", "", group_jid or "")
    return (f"g{digits}" if digits else "gunknown")[:64]


def dashboard_mesa_key(account_id: str) -> str:
    compact = re.sub(r"[^a-zA-Z0-9]", "", account_id or "")[:40]
    return (f"gacct{compact}" if compact else "gacctunknown")[:64]


def is_signed_echo(text: str) -> bool:
    """True when the text is an elenco-prefixed WhatsApp echo."""
    t = (text or "").strip()
    if not t:
        return False
    low = t.lower()
    for actor in ROSTER:
        if low.startswith(actor.prefix.lower()):
            return True
        head = actor.prefix.rstrip(":")
        if re.match(rf"^\s*{re.escape(head)}\s*dice\s*:", t, flags=re.I):
            return True
    return False


def _elenco_roots() -> tuple[Path, ...]:
    return (
        Path(__file__).resolve().parents[1] / "elenco",
        Path("/app/elenco"),
    )


def _parse_frontmatter(text: str) -> tuple[dict[str, str], str]:
    raw = (text or "").strip()
    if not raw.startswith("---"):
        return {}, raw
    parts = raw.split("---", 2)
    if len(parts) < 3:
        return {}, raw
    meta: dict[str, str] = {}
    for line in parts[1].splitlines():
        if ":" not in line:
            continue
        key, _, val = line.partition(":")
        key = key.strip().lower()
        val = val.strip().strip('"').strip("'")
        if key:
            meta[key] = val
    return meta, parts[2].strip()


@dataclass(frozen=True)
class ActorPack:
    actor_id: str
    mandate: str
    body: str
    skill: Optional[str] = None


@lru_cache(maxsize=64)
def load_actor_pack(actor_id: str) -> ActorPack:
    """One module per voice: elenco/{id}.md."""
    aid = (actor_id or "").strip()
    empty = ActorPack(actor_id=aid, mandate="", body="", skill=None)
    if not aid:
        return empty
    for root in _elenco_roots():
        path = root / f"{aid}.md"
        if not path.is_file():
            continue
        try:
            raw = path.read_text(encoding="utf-8")
        except OSError:
            return empty
        meta, body = _parse_frontmatter(raw)
        return ActorPack(
            actor_id=aid,
            mandate=(meta.get("mandate") or "").strip(),
            body=body.strip(),
            skill=(meta.get("skill") or "").strip() or None,
        )
    return empty


def voice_mandate(actor_id: str) -> str:
    return load_actor_pack(actor_id).mandate


def actor_brief(actor_id: str, *, limit: int = 900) -> str:
    """Body of elenco/{id}.md — operator notes for that voice."""
    return (load_actor_pack(actor_id).body or "")[:limit]


def actor_skill(actor_id: str) -> Optional[str]:
    return load_actor_pack(actor_id).skill


class _MandateMap(dict):
    def get(self, key, default=None):  # type: ignore[override]
        return voice_mandate(str(key)) or default


VOICE_MANDATES = _MandateMap()

# Fallback if a pack has no skill: frontmatter wins via actor_skill().
ACTOR_SKILL: dict[str, str] = {"norma": "legal"}


def context_line(*, account_slug: Optional[str], actor: Optional[HubActor]) -> str:
    bits = []
    if account_slug:
        bits.append(f"cuenta `{account_slug}`")
    if actor:
        bits.append(f"agente {actor.display}")
    if not bits:
        return ""
    return " · ".join(bits)
