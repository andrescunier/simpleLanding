"""Multi-bot configuration (Augusto pilot, Francisco stub)."""
from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class BotConfig:
    name: str
    account_id: str
    account_slug: str
    evolution_instance: str
    hermes_session_prefix: str
    locale: str = "es-AR"


BOTS: dict[str, BotConfig] = {
    "augusto": BotConfig(
        name="augusto",
        account_id="bed2df35-717f-4900-a4b1-7c3a7fb59b7c",
        account_slug="diap-arg",
        evolution_instance="AGUSTO",
        hermes_session_prefix="augusto-diap",
    ),
    "francisco": BotConfig(
        name="francisco",
        # Mystery-shopper n8n (FRANCISCOBOT7).
        account_id="bed2df35-717f-4900-a4b1-7c3a7fb59b7c",
        account_slug="diap-arg",
        evolution_instance="FRANCISCOBOT7",
        hermes_session_prefix="francisco-ops",
    ),
    "sorteo": BotConfig(
        name="sorteo",
        # DIAP campaña / ruleta — Evolution instance SORTEO.
        account_id="bed2df35-717f-4900-a4b1-7c3a7fb59b7c",
        account_slug="diap-arg",
        evolution_instance="SORTEO",
        hermes_session_prefix="sorteo-diap",
    ),
}


def get_bot(name: str | None) -> BotConfig:
    key = (name or "augusto").strip().lower()
    if key not in BOTS:
        return BOTS["augusto"]
    return BOTS[key]
