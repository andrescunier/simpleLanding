"""Unit tests that don't need MCP/network."""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.router import CONFIRM_RE, _tier1_match  # noqa: E402
from app.erp import extract_order_number, extract_sku_candidates  # noqa: E402
from app.identity import phone_candidates, _classify  # noqa: E402


def test_tier1_help():
    assert _tier1_match("ayuda").intent == "help"


def test_tier1_sku_price():
    m = _tier1_match("precio SKU ABC-123")
    assert m is not None
    assert m.intent == "product_lookup"
    assert m.sku and "ABC" in m.sku.upper()


def test_tier1_order():
    m = _tier1_match("estado del pedido 99881")
    assert m is not None
    assert m.intent == "order_status"
    assert m.order_number == "99881"


def test_confirm_re():
    m = CONFIRM_RE.match("CONFIRMAR PEDIDO AB12")
    assert m and m.group(1).upper() == "AB12"


def test_extract_sku():
    assert "XYZ-9" in extract_sku_candidates("sku XYZ-9") or extract_sku_candidates("sku: XYZ-9")


def test_extract_order():
    assert extract_order_number("pedido #45A") == "45A"


def test_phone_candidates_ar():
    c = phone_candidates("5491148705153")
    assert "5491148705153" in c
    assert "1148705153" in c or "91148705153" in c
    assert any(x.endswith("48705153") for x in c)


def test_classify_staff():
    assert _classify(["admin"], []) == "staff"
    assert _classify(["customer"], ["customer"]) == "customer"
    assert _classify([], ["supplier"]) == "supplier"


def test_refs_ar_iva():
    from app.refs import lookup_refs, format_refs

    entries = lookup_refs("AR", "accounting", "alícuota de IVA")
    assert entries and entries[0].topic == "iva"
    text = format_refs(
        entries, country_code="AR", country_label="Argentina", domain="accounting", query="IVA"
    )
    assert "afip" in text.lower() or "ARCA" in text


def test_social_parse():
    from app.social import parse_social_command

    assert parse_social_command("pausar redes")[0] == "pause"
    assert parse_social_command("borrador redes: hola mundo")[0] == "draft"
    assert parse_social_command("CONFIRMAR REDES AB12CD34")[0] == "confirm"


def test_skill_loader():
    from app.skill_loader import load_skill, resolve_skill_id, skill_prompt_block

    assert resolve_skill_id("contable") == "accounting"
    assert resolve_skill_id("mercado") == "market"
    pack = load_skill("legal")
    assert pack is not None
    assert "país" in pack.body.lower() or "country" in pack.body.lower()
    block = skill_prompt_block("market", country_code="AR", country_label="Argentina")
    assert "SKILL ACTIVA" in block and "Argentina" in block


def test_interlocutor_heuristic():
    from app.interlocutor import heuristic_extract, format_profile, empty_profile

    bits = heuristic_extract("Hola me llamo Ana y mi empresa es Acme SA, necesito automatizar WhatsApp")
    assert bits.get("preferred_name")
    assert bits.get("company")
    p = empty_profile()
    p["fields"] = bits
    assert "Ana" in format_profile(p) or "Acme" in format_profile(p)


def test_hub_mention_and_prefix():
    from app.hub import parse_mention, parse_use_short, prefix_reply, resolve_actor

    actor, rest = parse_mention("sofia: armar manual")
    assert actor and actor.id == "sofia"
    assert rest == "armar manual"
    none, raw = parse_mention("hola equipo")
    assert none is None
    assert "hola" in raw
    assert parse_use_short("usar sofia").id == "sofia"
    assert parse_use_short("usar andi").id == "andi"
    sofia = resolve_actor("sofía")
    prefixed = prefix_reply("listo", actor=sofia, is_group=True)
    assert prefixed.startswith("Sofía dice:")
    assert prefix_reply("listo", actor=sofia, is_group=False) == "listo"
    assert resolve_actor("emiliano") is None
    assert parse_use_short("usar emiliano") is None
    assert resolve_actor("frederick").id == "frederick"
    assert resolve_actor("taylor").id == "frederick"
    assert resolve_actor("maslow").id == "maslow"
    assert resolve_actor("brainiac").id == "brainiac"
    assert resolve_actor("fiscal").id == "norma"
    assert resolve_actor("cierre").id == "ciro"
    assert resolve_actor("goldratt").id == "eli"
    assert resolve_actor("nidia").id == "nidia"
    assert resolve_actor("vera").id == "vera"
    from app.hub import actor_brief, actor_skill, load_actor_pack, voice_mandate

    assert load_actor_pack("augusto").mandate
    assert "ERP" in voice_mandate("augusto") or "hecho" in voice_mandate("augusto").lower()
    assert actor_skill("norma") == "legal"
    assert "país" in actor_brief("norma").lower() or "jurisdicción" in actor_brief("norma")
    assert all(load_actor_pack(a).mandate for a in (
        "augusto", "sofia", "andi", "brainiac", "frederick", "maslow",
        "norma", "ciro", "vera", "eli", "nidia",
    ))


def test_hub_alias_slug():
    from app.hub import AGENT_SLUG_ALIASES, _fold

    assert AGENT_SLUG_ALIASES[_fold("sofia")] == "redes-sociales"


def test_group_person_session_keys():
    from app.db import session_pk
    from app.hub import dashboard_mesa_key, group_session_key, is_signed_echo

    assert group_session_key("120363430593709931@g.us") == "g120363430593709931"
    assert session_pk("g120363430593709931") == "g120363430593709931"
    assert session_pk("g120363430593709931").startswith("g")
    assert "gacct" in dashboard_mesa_key("bed2df35-717f-4900-a4b1-7c3a7fb59b7c")
    assert session_pk(dashboard_mesa_key("abc-123")) == dashboard_mesa_key("abc-123")
    assert is_signed_echo("Sofía dice:\nlisto")
    assert is_signed_echo("Augusto dice: hola")
    assert is_signed_echo("Frederick dice:\nestándar")
    assert is_signed_echo("Maslow dice: pertenencia")
    assert is_signed_echo("Brainiac dice: siguiente paso")
    assert not is_signed_echo("hola equipo")
    assert not is_signed_echo("sofia: armar manual")


def test_mesa_parse_and_should():
    from app.mesa import parse_voices_json, should_mesa
    from app.models import TurnRequest, TurnResponse

    voices = parse_voices_json(
        '{"voices":[{"id":"augusto","text":"ok","skip":false,"media":"none"},'
        '{"id":"sofia","text":"","skip":true,"media":"audio"}]}'
    )
    assert voices[0]["id"] == "augusto"
    assert voices[1]["skip"] is True
    assert voices[1]["media"] == "audio"

    req = TurnRequest(hub=True, is_group=True, text="hola", phone="54911")
    resp = TurnResponse(ok=True, tier="1", intent="help", reply_text="x", trace_id="t")
    assert should_mesa(req, resp) is True
    silent = TurnResponse(
        ok=True, tier="1", intent="group_silence", reply_text="", trace_id="t", silent=True
    )
    assert should_mesa(req, silent) is False
    dash = TurnRequest(hub=True, channel="dashboard", is_group=False, text="hola", phone="dashboard")
    assert should_mesa(dash, resp) is True


def test_parse_mention_forms():
    from app.hub import parse_mention

    # inicio con coma / dos puntos / @
    assert parse_mention("Sofía, armá el manual")[0].id == "sofia"
    assert parse_mention("@augusto: stock del sku X")[0].id == "augusto"
    actor, rest = parse_mention("María Eugenia: revisá el balance")
    assert actor.id == "maria" and rest == "revisá el balance"
    # @nombre en el medio (estilo WhatsApp), se quita del texto
    actor, rest = parse_mention("che @norma qué dice la ley de esto?")
    assert actor.id == "norma"
    assert "@norma" not in rest and "qué dice la ley" in rest
    # vocativo final con coma
    actor, rest = parse_mention("qué opinás de la promo, Sofía?")
    assert actor.id == "sofia" and rest == "qué opinás de la promo?"
    actor, rest = parse_mention("cerrás esto vos, María Eugenia?")
    assert actor.id == "maria" and rest == "cerrás esto vos?"
    # dos actores distintos => sin destinatario único (mesa)
    assert parse_mention("@sofia y @augusto qué opinan")[0] is None
    # sin mención / palabras comunes no disparan (cierre, fiscal, cx sin @)
    assert parse_mention("necesito el cierre del mes")[0] is None
    assert parse_mention("hola equipo, cómo va el cx")[0] is None
    assert parse_mention("mail: hola@empresa.com")[0] is None


def test_addressed_actor_target_agent():
    from app.models import TurnRequest
    from app.router import addressed_actor

    req = TurnRequest(hub=True, channel="dashboard", is_group=True, text="hola qué tal", target_agent="vera")
    actor, rest = addressed_actor(req)
    assert actor.id == "vera" and rest == "hola qué tal"
    # la mención en el texto gana sobre target_agent
    req2 = TurnRequest(hub=True, is_group=True, text="sofia: armar post", target_agent="vera")
    assert addressed_actor(req2)[0].id == "sofia"
    req3 = TurnRequest(hub=True, is_group=True, text="hola", target_agent="")
    assert addressed_actor(req3)[0] is None
    req4 = TurnRequest(hub=True, is_group=True, text="hola", target_agent="noexiste")
    assert addressed_actor(req4)[0] is None


def test_mesa_expand_only_addressed(monkeypatch):
    import asyncio

    from app import mesa
    from app.hub import resolve_actor
    from app.models import TurnRequest, TurnResponse

    async def fake_voices(**_kwargs):
        return [
            {"id": "augusto", "text": "dato ops", "skip": False, "media": "none"},
            {"id": "sofia", "text": "mi respuesta", "skip": False, "media": "none"},
            {"id": "norma", "text": "cumplimiento", "skip": False, "media": "none"},
            {"id": "vera", "text": "tengo texto pero skip", "skip": True, "media": "none"},
        ]

    monkeypatch.setattr(mesa, "_llm_voices", fake_voices)
    monkeypatch.setattr(mesa.db, "append_mesa_thread", lambda *_a, **_k: None)

    req = TurnRequest(hub=True, is_group=True, text="sofia: qué publicamos", phone="g1")
    resp = TurnResponse(ok=True, tier="1", intent="help", reply_text="base", trace_id="t")
    out = asyncio.run(
        mesa.expand(req, resp, session_phone="g1", speaker="Andi", mentioned=resolve_actor("sofia"))
    )
    assert [r.actor_id for r in out.replies] == ["sofia"]
    assert out.replies[0].text.startswith("Sofía dice:")
    assert out.active_agent == "Sofía"

    # sin destinatario: varias voces, skip respetado, default_agent primero, tope MAX_TURN_VOICES
    monkeypatch.setattr(mesa, "MAX_TURN_VOICES", 2)
    req2 = TurnRequest(hub=True, is_group=True, text="qué opinan", phone="g1", default_agent="augusto")
    resp2 = TurnResponse(ok=True, tier="1", intent="help", reply_text="base", trace_id="t")
    out2 = asyncio.run(mesa.expand(req2, resp2, session_phone="g1", speaker="Andi", mentioned=None))
    ids = [r.actor_id for r in out2.replies]
    assert ids == ["augusto", "sofia"]
    assert "vera" not in ids


def test_mesa_fallback_only_addressed():
    from app.mesa import _fallback_voices

    solo = _fallback_voices("respuesta base", "norma")
    assert [v["id"] for v in solo] == ["norma"] and solo[0]["text"] == "respuesta base"
    assert any(v["id"] == "augusto" and not v["skip"] for v in _fallback_voices("x", None))


def test_group_profile_summary():
    from app.interlocutor import format_profile, profile_summary_for_prompt

    p = {
        "kind": "group",
        "last_speaker": "Andi",
        "last_speaker_phone": "5491170303709",
        "fields": {"company": "Simple"},
        "sources": {},
    }
    text = format_profile(p)
    assert "grupo" in text.lower()
    assert "Andi" in text
    summary = profile_summary_for_prompt(p)
    assert "grupo_persona" in summary
    assert "Andi" in summary
