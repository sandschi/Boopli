"""Remotes without an entity of their own (issue #16): Boopli listens to their device triggers."""

from __future__ import annotations

import asyncio
import sys
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest

sys.path.insert(0, str(Path(__file__).parents[1]))

from custom_components.boopli import device_buttons, engine, manager as manager_module  # noqa: E402
from homeassistant.util import dt as dt_util  # noqa: E402
from homeassistant.util.async_ import create_eager_task  # noqa: E402

REMOTE = "remote-1"
ON = "mqtt|action|on"
OFF = "mqtt|action|off"


def config(subtype: str, kind: str = "action", **more) -> dict:
    return {"platform": "device", "domain": "mqtt", "device_id": REMOTE, "type": kind, "subtype": subtype, "metadata": {}, **more}


def button(press: str = ON, does: str = engine.DOES_DONE) -> engine.Trigger:
    return engine.Trigger(kind=engine.TRIGGER_BUTTON, device_id=REMOTE, press=press, does=does)


def chore(chore_id: str, triggers: list[engine.Trigger] | None = None, starts: bool = False) -> engine.Chore:
    return engine.Chore(
        id=chore_id, name=chore_id, steps=[engine.Step(f"{chore_id}-s", "Feed the cat", triggers=triggers or [], starts_chore=starts)]
    )


@pytest.fixture
def manager(monkeypatch):
    manager = manager_module.BoopliManager(MagicMock())
    manager.hass.states.get.return_value = None
    manager.hass.async_create_task = lambda coro: coro.close()  # no phones here
    monkeypatch.setattr(manager, "_tick", lambda: None)
    monkeypatch.setattr(manager, "_save", lambda: None)
    monkeypatch.setattr(manager_module, "device_name", lambda _hass, _id: "Rodret")
    return manager


def start(manager, a_chore: engine.Chore):
    manager.chores[a_chore.id] = a_chore
    run, _ = engine.start_run(a_chore, dt_util.utcnow())
    manager.runs[run.id] = run
    return run


# --- the engine --------------------------------------------------------------------------


def test_a_press_is_saved_as_one_text():
    assert engine.join_press("mqtt", "action", "on") == ON
    assert engine.split_press(ON) == ("mqtt", "action", "on")
    assert engine.split_press("zha|remote_button_short_press|a|b") == ("zha", "remote_button_short_press", "a|b")
    for bad in ("", "single", "mqtt|action", "mqtt|action|"):
        assert engine.split_press(bad) is None


def test_a_device_button_needs_a_press():
    """Holding a dimmer reports two things (start and let go): "any press" would count twice."""
    assert engine.validate_trigger(button()) is None
    assert engine.validate_trigger(button("")) is not None
    assert engine.validate_buttons([engine.ButtonCfg(device_id=REMOTE, press="")]) is not None


def test_two_presses_of_one_remote_can_do_two_things():
    on, off = engine.ButtonCfg(device_id=REMOTE, press=ON), engine.ButtonCfg(device_id=REMOTE, press=OFF, does=engine.DOES_SNOOZE)
    assert engine.validate_buttons([on, off]) is None
    assert engine.validate_buttons([on, on]) is not None


def test_a_button_is_an_entity_or_a_device_never_both():
    data = {"kind": "button", "entity_id": "event.x", "device_id": REMOTE, "press": ON}
    assert engine.Trigger.from_dict(data).entity_id == ""
    assert engine.ButtonCfg.from_dict(data).entity_id == ""
    assert engine.Trigger.from_dict({**data, "kind": "state"}).device_id == ""  # only buttons
    assert engine.ButtonCfg.from_dict({"entity_id": "event.x"}).device_id == ""  # saved before devices


def test_the_devices_in_use():
    settings = engine.Settings(buttons=[engine.ButtonCfg(device_id="a", press=ON), engine.ButtonCfg("event.x")])
    assert engine.button_devices(settings, [chore("c", [button()])]) == {"a", REMOTE}
    assert engine.button_devices(None, None) == set()


# --- the manager ---------------------------------------------------------------------------


def test_a_press_finishes_and_another_snoozes(manager):
    run = start(manager, chore("cat", [button(), button(OFF, engine.DOES_SNOOZE)]))
    manager._device_pressed("another-remote", ON)
    manager._device_pressed(REMOTE, "mqtt|action|brightness_stop")
    assert run.steps[0].status == engine.STEP_ACTIVE and run.steps[0].snoozed_until is None
    manager._device_pressed(REMOTE, OFF)
    assert run.steps[0].snoozed_until is not None
    manager._device_pressed(REMOTE, ON)
    assert manager.runs == {}


def test_a_general_button_of_a_device(manager):
    manager.settings.buttons = [engine.ButtonCfg(device_id=REMOTE, press=ON)]
    run = start(manager, chore("a"))
    manager._device_pressed(REMOTE, OFF)
    assert run.id in manager.runs
    manager._device_pressed(REMOTE, ON)
    assert run.id not in manager.runs


def test_a_press_catches_a_chore_and_two_chores_ask(manager):
    manager.chores = {"a": chore("a", [button()], starts=True)}
    manager._device_pressed(REMOTE, ON)
    assert manager.progress.stats.get(engine.STAT_CHORE_DONE) == 1
    manager.chores = {"a": chore("a", [button()], starts=True), "b": chore("b", [button()], starts=True)}
    manager._device_pressed(REMOTE, ON)
    assert [sorted(o.chore_id for o in q.options) for q in manager.catch_questions] == [["a", "b"]]


def test_an_entity_change_never_counts_for_a_device_button(manager):
    run = start(manager, chore("cat", [button()]))
    state = lambda s: SimpleNamespace(state=s, attributes={"event_type": ON})  # noqa: E731
    manager._trigger_entity_changed(SimpleNamespace(data={"entity_id": "event.x", "old_state": state("1"), "new_state": state("2")}))
    assert run.id in manager.runs


def test_only_the_presses_in_use_are_listened_to(manager, monkeypatch):
    seen: list[frozenset] = []
    monkeypatch.setattr(manager._device_buttons, "watch", seen.append)
    manager.settings.buttons = [engine.ButtonCfg(device_id=REMOTE, press=OFF)]
    start(manager, chore("cat", [button()]))
    manager._watch_triggers()
    assert seen == [frozenset({(REMOTE, ON), (REMOTE, OFF)})]


def test_while_the_panel_learns_a_press_nothing_else_happens(manager, monkeypatch):
    removed: list[int] = []

    async def listen(_hass, _device_id, heard):
        heard(ON)
        manager._device_pressed(REMOTE, ON)  # pressed while Boopli is still setting up the listening
        return lambda: removed.append(1)

    monkeypatch.setattr(manager_module, "async_listen_to_device", listen)
    run = start(manager, chore("cat", [button()]))
    heard: list[str] = []
    stop = asyncio.run(manager.async_learn_press(REMOTE, "", heard.append))
    assert heard == [ON]
    manager._device_pressed(REMOTE, ON)
    assert run.id in manager.runs
    stop()
    stop()  # twice does no harm
    assert removed == [1]
    manager._device_pressed(REMOTE, ON)
    assert run.id not in manager.runs


def test_learning_says_when_a_remote_is_not_there(manager, monkeypatch):
    async def listen(*_args):
        return None

    monkeypatch.setattr(manager_module, "async_listen_to_device", listen)
    with pytest.raises(manager_module.BoopliError):
        asyncio.run(manager.async_learn_press(REMOTE, "", lambda _press: None))
    assert manager._learning == []


# --- Home Assistant's device triggers --------------------------------------------------------


def test_only_presses_count_as_buttons():
    assert device_buttons._press_of(config("on")) == ON
    assert device_buttons._press_of({"domain": "sensor", "type": "battery_level", "entity_id": "sensor.x"}) == ""
    assert device_buttons._press_of(config("device_offline", "device_offline")) == ""
    assert device_buttons._press_of({"domain": "zwave_js", "type": "state.node_status"}) == ""


def test_remotes_with_an_event_entity_are_left_out_unless_in_use(monkeypatch):
    async def automations(_hass, _kind, _ids=None):
        return {"b": [config("on")], "a": [config("on"), config("off"), config("on")], "lamp": [{"domain": "light", "type": "turned_on", "entity_id": "light.x"}]}

    monkeypatch.setattr(device_buttons, "async_get_device_automations", automations)
    monkeypatch.setattr(device_buttons, "device_name", lambda _hass, device_id: device_id)
    monkeypatch.setattr(device_buttons, "_has_button_entity", lambda _hass, device_id: device_id == "b")
    found = asyncio.run(device_buttons.async_list_device_buttons(MagicMock()))
    assert found == [{"device_id": "a", "name": "a", "presses": [ON, OFF]}]
    assert [d["device_id"] for d in asyncio.run(device_buttons.async_list_device_buttons(MagicMock(), ["b"]))] == ["a", "b"]


class Bench:
    """A DeviceButtons with a remote that can be there or not, and a clock moved by hand."""

    def __init__(self, monkeypatch):
        self.ready = False
        self.attached: list[str] = []
        self.removed: list[str] = []
        self.delays: list[int] = []
        self.retry = None
        self.pressed: list[tuple[str, str]] = []
        self.fire: dict[str, object] = {}

        async def configs(_hass, _device_id):
            return {ON: config("on"), OFF: config("off")} if self.ready else {}

        async def attach(_hass, cfg, pressed):
            press = f"mqtt|action|{cfg['subtype']}"
            await asyncio.sleep(0)
            self.attached.append(press)
            self.fire[press] = pressed
            return lambda: self.removed.append(press)

        def later(_hass, delay, action):
            self.delays.append(delay)
            self.retry = action
            return lambda: setattr(self, "retry", None)

        monkeypatch.setattr(device_buttons, "_async_press_configs", configs)
        monkeypatch.setattr(device_buttons, "_async_attach", attach)
        monkeypatch.setattr(device_buttons, "async_call_later", later)

        def background(coro, name, eager_start=True):  # starts tasks the way Home Assistant does
            loop = asyncio.get_running_loop()
            return create_eager_task(coro, name=name, loop=loop) if eager_start else loop.create_task(coro, name=name)

        hass = SimpleNamespace(async_create_background_task=background)
        self.buttons = device_buttons.DeviceButtons(hass, lambda device_id, press: self.pressed.append((device_id, press)))

    async def settle(self):
        for _ in range(20):
            await asyncio.sleep(0)


def test_a_remote_that_is_not_ready_is_tried_again(monkeypatch):
    async def run():
        bench = Bench(monkeypatch)
        bench.buttons.watch(frozenset({(REMOTE, ON)}))
        await bench.settle()
        for _ in range(4):
            bench.retry(None)
            await bench.settle()
        assert bench.delays == [10, 30, 60, 300, 300]
        assert bench.attached == []
        bench.ready = True
        bench.retry(None)
        await bench.settle()
        assert bench.attached == [ON]
        assert len(bench.delays) == 5  # no further try
        bench.fire[ON]()
        assert bench.pressed == [(REMOTE, ON)]

    asyncio.run(run())


def test_a_remote_that_is_gone_does_not_block_a_new_one(monkeypatch):
    async def run():
        bench = Bench(monkeypatch)
        bench.buttons.watch(frozenset({("gone", ON)}))
        await bench.settle()
        bench.ready = True
        bench.buttons.watch(frozenset({(REMOTE, ON)}))
        await bench.settle()
        assert bench.attached == [ON]

    asyncio.run(run())


def test_what_is_no_longer_needed_is_let_go(monkeypatch):
    async def run():
        bench = Bench(monkeypatch)
        bench.ready = True
        bench.buttons.watch(frozenset({(REMOTE, ON)}))
        await bench.settle()
        bench.buttons.watch(frozenset({(REMOTE, OFF)}))
        await bench.settle()
        assert (bench.attached, bench.removed) == ([ON, OFF], [ON])
        bench.buttons.stop()
        assert bench.removed == [ON, OFF]

    asyncio.run(run())


def test_a_change_while_it_is_still_attaching(monkeypatch):
    async def run():
        bench = Bench(monkeypatch)
        bench.ready = True
        bench.buttons.watch(frozenset({(REMOTE, ON)}))
        await asyncio.sleep(0)  # the first one is on its way
        bench.buttons.watch(frozenset({(REMOTE, OFF)}))
        await bench.settle()
        assert bench.attached == [ON, OFF]
        assert bench.removed == [ON]  # came in too late, let go at once

    asyncio.run(run())
