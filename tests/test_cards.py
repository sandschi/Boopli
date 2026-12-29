"""Home Assistant cards on the wall board (#15): their code, the checks, and who may change them."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest

sys.path.insert(0, str(Path(__file__).parents[1]))

from custom_components.boopli import cards, engine, manager as manager_module, websocket_api  # noqa: E402
from custom_components.boopli.const import ACCESS_ALL, DOMAIN  # noqa: E402
from custom_components.boopli.errors import BoopliError  # noqa: E402

TILE = '{"type": "tile", "entity": "light.desk"}'
LOCK = '{"type": "tile", "entity": "lock.door"}'


def card(config: str = TILE, tile_id: str = "t1", **place) -> dict:
    return {"id": tile_id, "type": "ha_card", "x": 0, "y": 0, "w": 4, "h": 2, **place, "options": {"config": config}}


def settings(*tiles: dict, board: str = "b1") -> dict:
    return {"boards": [{"id": board, "name": "Wall", "tiles": list(tiles)}]}


def check(config: str):
    return engine.validate_settings(engine.Settings.from_dict(settings(card(config))))


def make_manager(*tiles: dict):
    manager = manager_module.BoopliManager(MagicMock())
    manager._watch_presence = manager._watch_lights = manager._tick = MagicMock()
    manager.access_level = ACCESS_ALL
    manager.save_settings(settings(*tiles))
    return manager


def saved(manager) -> list[str]:
    return [t.options.get("config") for t in manager.settings.boards[0].tiles]


def test_a_card_tile_keeps_its_config_and_has_no_look_of_its_own():
    tile = engine.Tile.from_dict(card(f"  {TILE} "))
    assert tile.options == {"config": TILE}
    assert check(TILE) is None


def test_a_card_tile_needs_a_card():
    assert "Select a Home Assistant card" in check("")


@pytest.mark.parametrize("bad", ["{broken", "[]", '"tile"', "{}", '{"type": 5}', '{"type": " "}', '{"type": "tile", "x": NaN}', '{"type": "tile", "x": -Infinity}', "[" * 5000])
def test_a_config_that_is_no_card_is_refused(bad):
    assert "not valid" in check(bad)


def test_a_config_can_be_only_so_long():
    long = json.dumps({"type": "markdown", "content": "x" * engine.TILE_CARD_MAX})
    assert f"up to {engine.TILE_CARD_MAX} characters" in check(long)


def test_code_becomes_a_config_and_back():
    code = "type: entities\ntitle: Küche\nentities:\n  - light.desk\n  - entity: sun.sun\n"
    config = cards.config_from_code(code)
    assert json.loads(config) == {"type": "entities", "title": "Küche", "entities": ["light.desk", {"entity": "sun.sun"}]}
    assert cards.code_from_config(config) == "type: entities\ntitle: Küche\nentities:\n- light.desk\n- entity: sun.sun\n"
    assert json.loads(cards.config_from_code(TILE)) == json.loads(TILE)  # JSON works too


@pytest.mark.parametrize("bad", ["type: [", "a: b: c", "type: tile\nname: !secret door", "type: tile\nx: !include /etc/passwd", "type: tile\nn: .nan"])
def test_code_that_cannot_be_read_is_refused(bad):
    with pytest.raises(BoopliError, match="not valid card code"):
        cards.config_from_code(bad)


@pytest.mark.parametrize("bad", ["", "- type: tile", "entity: light.desk", "hello"])
def test_code_without_a_type_is_refused(bad):
    with pytest.raises(BoopliError, match="set the card type"):
        cards.config_from_code(bad)


def test_code_that_is_too_long_is_refused():
    for size in (engine.TILE_CARD_MAX, engine.TILE_CARD_MAX * 3):
        with pytest.raises(BoopliError, match="too long"):
            cards.config_from_code("type: markdown\ncontent: " + "x" * size)


def test_an_alias_works_in_card_code():
    code = "type: entities\nentities:\n  - &desk {entity: light.desk, name: Desk}\n  - *desk\n  - {<<: *desk, name: Lamp}\n"
    desk = {"entity": "light.desk", "name": "Desk"}
    assert json.loads(cards.config_from_code(code))["entities"] == [desk, desk, {"entity": "light.desk", "name": "Lamp"}]


@pytest.mark.parametrize(("first", "row"), [("[x, x]", "[{}]"), ("{x: 1}", "{{<<: [{}]}}")])
def test_aliases_that_blow_up_are_refused_without_building_them(first, row):
    lines = ["type: tile", f"a0: &a0 {first}"]
    lines += [f"a{i}: &a{i} " + row.format(", ".join([f"*a{i - 1}"] * 10)) for i in range(1, 30)]  # 10 to the power of 29
    with pytest.raises(BoopliError, match="too long"):
        cards.config_from_code("\n".join(lines))


def test_an_alias_that_contains_itself_is_refused():
    with pytest.raises(BoopliError, match="not valid card code"):
        cards.config_from_code("type: tile\nx: &x [*x]")


def test_a_person_cannot_add_or_change_a_card():
    manager = make_manager(card())
    for tiles in ([card(LOCK)], [card(), card(LOCK, "t2", y=4)], [card(tile_id="t2")]):
        with pytest.raises(BoopliError, match="Only an administrator"):
            manager.save_settings(settings(*tiles), admin=False)
    with pytest.raises(BoopliError, match="Only an administrator"):
        manager.save_settings(settings(card(), board="b2"), admin=False)
    assert saved(manager) == [TILE]


def test_a_person_can_move_resize_and_remove_a_card():
    manager = make_manager(card())
    manager.save_settings(settings(card(x=3, y=2, w=6)), admin=False)
    assert (manager.settings.boards[0].tiles[0].x, saved(manager)) == (3, [TILE])
    manager.save_settings(settings(), admin=False)
    assert saved(manager) == []


def test_an_admin_can_change_a_card():
    manager = make_manager(card())
    manager.save_settings(settings(card(LOCK)), admin=True)
    assert saved(manager) == [LOCK]


@pytest.mark.parametrize("admin", [True, False])
def test_the_save_command_looks_at_who_is_asking(admin):
    manager = make_manager(card())
    manager.snapshot = lambda: {"settings": {"ladders": []}}  # the rest of it is not what is tested here
    hass = MagicMock()
    hass.data = {DOMAIN: manager}
    connection = MagicMock()
    connection.user = SimpleNamespace(is_admin=admin)
    websocket_api.ws_settings_save(hass, connection, {"id": 1, "type": "boopli/settings_save", "settings": settings(card(LOCK))})
    assert saved(manager) == [LOCK if admin else TILE]


def test_the_code_command_goes_both_ways():
    connection = MagicMock()
    connection.user = SimpleNamespace(is_admin=True)
    websocket_api.ws_card_code(MagicMock(data={}), connection, {"id": 1, "type": "boopli/card_code", "code": "type: tile"})
    assert connection.send_result.call_args[0][1] == {"config": '{"type": "tile"}', "code": "type: tile\n"}
    websocket_api.ws_card_code(MagicMock(data={}), connection, {"id": 2, "type": "boopli/card_code", "config": ""})
    assert connection.send_result.call_args[0][1] == {"config": "", "code": ""}


@pytest.mark.parametrize(("number", "value"), [("1e3", 1000), ("1E+4", 10000), ("-2.5e-1", -0.25), ("1.e2", 100), (".5e1", 5)])
def test_a_number_with_an_exponent_stays_a_number(number, value):
    config = json.loads(cards.config_from_code(f"type: gauge\nmax: {number}\n"))
    assert config["max"] == value and not isinstance(config["max"], str)


def test_text_that_looks_like_such_a_number_stays_text():
    config = '{"type": "markdown", "content": "1e3", "title": "12e5"}'
    assert json.loads(cards.config_from_code(cards.code_from_config(config))) == json.loads(config)
    assert json.loads(cards.config_from_code(config)) == json.loads(config)


def test_a_number_too_big_to_keep_is_refused():
    with pytest.raises(BoopliError, match="not valid card code"):
        cards.config_from_code("type: gauge\nmax: 1e999")
