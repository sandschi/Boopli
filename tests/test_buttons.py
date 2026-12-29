"""Buttons (issue #16): a press snoozes a step, and general buttons in Settings act on what is nudging."""

from __future__ import annotations

import sys
from datetime import timedelta
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock

sys.path.insert(0, str(Path(__file__).parents[1]))

from custom_components.boopli import engine, manager as manager_module  # noqa: E402
from homeassistant.util import dt as dt_util  # noqa: E402

BUTTON = "event.kitchen_button"


def make_manager(monkeypatch):
    manager = manager_module.BoopliManager(MagicMock())
    manager.hass.states.get.return_value = None
    manager.hass.async_create_task = lambda coro: coro.close()  # no phones here
    ticks: list[int] = []
    monkeypatch.setattr(manager, "_tick", lambda: ticks.append(1))
    monkeypatch.setattr(manager, "_save", lambda: None)
    return manager, ticks


def press(manager, kind: str = "single", entity_id: str = BUTTON) -> None:
    state = lambda s: SimpleNamespace(state=s, attributes={"event_type": kind})  # noqa: E731
    manager._trigger_entity_changed(
        SimpleNamespace(
            data={"entity_id": entity_id, "old_state": state("2026-12-19T10:00:00"), "new_state": state("2026-12-19T10:05:00")}
        )
    )


def button(press_kind: str = "", does: str = engine.DOES_DONE) -> engine.Trigger:
    return engine.Trigger(kind=engine.TRIGGER_BUTTON, entity_id=BUTTON, press=press_kind, does=does)


def one_step_chore(chore_id: str, triggers: list[engine.Trigger] | None = None, starts: bool = False) -> engine.Chore:
    return engine.Chore(
        id=chore_id,
        name=chore_id,
        steps=[engine.Step(f"{chore_id}-s", "Feed the cat", triggers=triggers or [], starts_chore=starts)],
    )


def start(manager, chore: engine.Chore, when=None):
    manager.chores[chore.id] = chore
    run, _ = engine.start_run(chore, when or dt_util.utcnow())
    manager.runs[run.id] = run
    return run


# --- the engine --------------------------------------------------------------------------


def test_older_triggers_mean_done():
    assert engine.Trigger.from_dict({"kind": "button", "entity_id": BUTTON}).does == engine.DOES_DONE


def test_only_a_button_can_snooze():
    assert engine.validate_trigger(button(does=engine.DOES_SNOOZE)) is None
    tag = engine.Trigger(kind=engine.TRIGGER_TAG, tag_id="x", does=engine.DOES_SNOOZE)
    assert engine.validate_trigger(tag) == "Only a button can snooze a step."
    assert engine.validate_trigger(button(does="later")) is not None


def test_a_snooze_button_is_no_wait_condition():
    chore = engine.Chore(id="c", name="C", steps=[engine.Step("s", "Step", wait_for=[button(does=engine.DOES_SNOOZE)])])
    assert "cannot be a wait condition" in str(engine.validate_chore(chore))


def test_a_snooze_button_never_starts_a_chore():
    chore = one_step_chore("c", [button(does=engine.DOES_SNOOZE)], starts=True)
    assert engine.catch_watches(chore) == []
    assert engine.validate_chore(chore) is not None  # it could never start by itself
    both = one_step_chore("d", [button("single"), button("double", engine.DOES_SNOOZE)], starts=True)
    assert [t.press for _s, triggers, _a in engine.catch_watches(both) for t in triggers] == ["single"]
    assert engine.validate_chore(both) is None


def test_general_buttons_are_checked():
    ok = engine.ButtonCfg(BUTTON, "single", engine.DOES_DONE)
    assert engine.validate_buttons([ok, engine.ButtonCfg(BUTTON, "double", engine.DOES_SNOOZE)]) is None
    assert engine.validate_buttons([engine.ButtonCfg("light.kitchen")]) is not None
    assert engine.validate_buttons([engine.ButtonCfg(BUTTON, does="later")]) is not None
    assert engine.validate_buttons([ok, engine.ButtonCfg(BUTTON, "single", engine.DOES_SNOOZE)]) is not None
    assert engine.validate_buttons([ok, engine.ButtonCfg(BUTTON, "")]) is not None  # any press overlaps "single"
    assert engine.validate_buttons([engine.ButtonCfg(BUTTON, ""), ok]) is not None
    many = [engine.ButtonCfg(f"event.b{i}") for i in range(engine.BUTTONS_MAX + 1)]
    assert engine.validate_buttons(many) is not None


def test_settings_keep_the_buttons():
    settings = engine.Settings.from_dict({"buttons": [{"entity_id": BUTTON, "press": "double", "does": "snooze"}]})
    assert settings.buttons == [engine.ButtonCfg(BUTTON, "double", engine.DOES_SNOOZE)]
    assert engine.to_dict(settings)["buttons"] == [
        {"entity_id": BUTTON, "press": "double", "does": "snooze", "device_id": ""}
    ]
    assert engine.Settings.from_dict({}).buttons == []


def test_the_general_button_means_the_nudging_step_started_last():
    now = dt_util.utcnow()
    a, _ = engine.start_run(one_step_chore("a"), now - timedelta(minutes=30))
    b, _ = engine.start_run(one_step_chore("b"), now - timedelta(minutes=20))
    c, _ = engine.start_run(one_step_chore("c"), now - timedelta(minutes=10))
    assert engine.button_step([a, b, c], now) == (c, c.steps[0])  # nothing nudging: the newest
    a.steps[0].nudge_count = 1
    b.steps[0].nudge_count = 2
    assert engine.button_step([a, b, c], now) == (b, b.steps[0])  # nudging wins, and of those the newest
    assert engine.button_step([], now) is None


def test_a_snoozed_step_or_one_you_are_on_is_not_nudging_now():
    now = dt_util.utcnow()
    a, _ = engine.start_run(one_step_chore("a"), now - timedelta(minutes=30))
    b, _ = engine.start_run(one_step_chore("b"), now - timedelta(minutes=20))
    a.steps[0].nudge_count = b.steps[0].nudge_count = 1
    engine.snooze_step(b.steps[0], 15, now)
    assert engine.button_step([a, b], now) == (a, a.steps[0])  # a second press reaches the other step
    engine.start_on_it(a.steps[0], 30, now)
    assert engine.button_step([a, b], now) == (b, b.steps[0])  # both quiet: the newest active step
    assert engine.button_step([a, b], now + timedelta(minutes=16)) == (b, b.steps[0])  # the snooze is over


def test_you_are_on_it_until_the_check_in_is_sent():
    """Quiet hours can hold the "still on it?" question back: the step stays yours until it is sent."""
    now = dt_util.utcnow()
    a, _ = engine.start_run(one_step_chore("a"), now - timedelta(minutes=30))
    b, _ = engine.start_run(one_step_chore("b"), now - timedelta(minutes=20))
    a.steps[0].nudge_count = b.steps[0].nudge_count = 1
    engine.start_on_it(b.steps[0], 30, now - timedelta(hours=1))  # its time ran out, nothing was asked yet
    assert engine.button_step([a, b], now) == (a, a.steps[0])
    b.steps[0].on_it_until = None  # the check-in was sent
    assert engine.button_step([a, b], now) == (b, b.steps[0])


def test_a_run_away_mode_paused_is_not_nudging():
    now = dt_util.utcnow()
    a, _ = engine.start_run(one_step_chore("a"), now - timedelta(minutes=30))
    b, _ = engine.start_run(one_step_chore("b"), now - timedelta(minutes=20))
    a.steps[0].nudge_count = b.steps[0].nudge_count = 1
    assert engine.button_step([a, b], now) == (b, b.steps[0])
    assert engine.button_step([a, b], now, frozenset({b.id})) == (a, a.steps[0])
    a.steps[0].nudge_count = 0  # nothing nudging: the newest step, but never one that is paused
    assert engine.button_step([a, b], now, frozenset({b.id})) == (a, a.steps[0])
    assert engine.button_step([a, b], now, frozenset({a.id, b.id})) is None  # only paused chores: nothing happens


def test_a_general_button_leaves_a_paused_chore_alone(monkeypatch):
    manager, ticks = make_manager(monkeypatch)
    manager.settings.buttons = [engine.ButtonCfg(BUTTON, "", engine.DOES_SNOOZE)]
    run = start(manager, one_step_chore("paused"))
    manager.away = engine.Away(active=True)
    press(manager)
    assert run.steps[0].snoozed_until is None
    assert ticks == []


# --- the manager ---------------------------------------------------------------------------


def test_a_snooze_press_snoozes_the_step_and_does_not_finish_it(monkeypatch):
    manager, ticks = make_manager(monkeypatch)
    run = start(manager, one_step_chore("cat", [button("single"), button("double", engine.DOES_SNOOZE)]))
    press(manager, "double")
    step = run.steps[0]
    assert step.status == engine.STEP_ACTIVE
    assert step.snoozed_until is not None
    assert ticks
    press(manager, "single")
    assert manager.runs == {}  # the other press finishes it


def test_a_snooze_press_does_not_start_a_chore(monkeypatch):
    manager, _ticks = make_manager(monkeypatch)
    manager.chores = {"cat": one_step_chore("cat", [button("single"), button("double", engine.DOES_SNOOZE)], starts=True)}
    press(manager, "double")
    assert manager.runs == {}
    assert manager.catch_questions == []
    press(manager, "single")
    assert manager.progress.stats.get(engine.STAT_CHORE_DONE) == 1  # caught and done at once


def test_a_general_button_finishes_the_nudging_step(monkeypatch):
    manager, _ticks = make_manager(monkeypatch)
    manager.settings.buttons = [engine.ButtonCfg(BUTTON, "single", engine.DOES_DONE)]
    now = dt_util.utcnow()
    first = start(manager, one_step_chore("a"), now - timedelta(minutes=20))
    second = start(manager, one_step_chore("b"), now - timedelta(minutes=10))
    first.steps[0].nudge_count = 1
    press(manager, "single")
    assert first.id not in manager.runs  # the nudging one is done
    assert second.id in manager.runs
    assert manager.progress.stats.get(engine.STAT_CHORE_DONE) == 1


def test_a_general_button_skips_a_chore_away_mode_paused(monkeypatch):
    manager, _ticks = make_manager(monkeypatch)
    manager.settings.buttons = [engine.ButtonCfg(BUTTON, "single", engine.DOES_DONE)]
    now = dt_util.utcnow()
    keeps = one_step_chore("keeps")
    keeps.keeps_going = True
    first = start(manager, keeps, now - timedelta(minutes=20))
    second = start(manager, one_step_chore("paused"), now - timedelta(minutes=10))
    first.steps[0].nudge_count = second.steps[0].nudge_count = 1
    manager.away = engine.Away(active=True)
    press(manager, "single")
    assert first.id not in manager.runs  # the chore that keeps going is done
    assert second.id in manager.runs


def test_two_snooze_presses_reach_two_steps(monkeypatch):
    manager, _ticks = make_manager(monkeypatch)
    manager.settings.buttons = [engine.ButtonCfg(BUTTON, "", engine.DOES_SNOOZE)]
    now = dt_util.utcnow()
    first = start(manager, one_step_chore("a"), now - timedelta(minutes=20))
    second = start(manager, one_step_chore("b"), now - timedelta(minutes=10))
    first.steps[0].nudge_count = second.steps[0].nudge_count = 1
    press(manager)
    assert second.steps[0].snoozed_until is not None and first.steps[0].snoozed_until is None
    press(manager)
    assert first.steps[0].snoozed_until is not None


def test_a_general_button_snoozes(monkeypatch):
    manager, ticks = make_manager(monkeypatch)
    manager.settings.buttons = [engine.ButtonCfg(BUTTON, "", engine.DOES_SNOOZE)]
    run = start(manager, one_step_chore("a"))
    press(manager, "long")
    assert run.steps[0].snoozed_until is not None
    assert run.id in manager.runs
    assert ticks


def test_a_general_button_with_nothing_running_does_nothing(monkeypatch):
    manager, ticks = make_manager(monkeypatch)
    manager.settings.buttons = [engine.ButtonCfg(BUTTON)]
    press(manager)
    assert manager.runs == {}
    assert ticks == []


def test_a_general_button_only_listens_to_its_press(monkeypatch):
    manager, _ticks = make_manager(monkeypatch)
    manager.settings.buttons = [engine.ButtonCfg(BUTTON, "double")]
    run = start(manager, one_step_chore("a"))
    press(manager, "single")
    assert run.id in manager.runs


def test_a_step_of_its_own_takes_the_press_first(monkeypatch):
    """The same button on a step and in Settings: the step's own setting wins, only one thing happens."""
    manager, _ticks = make_manager(monkeypatch)
    manager.settings.buttons = [engine.ButtonCfg(BUTTON)]
    now = dt_util.utcnow()
    own = start(manager, one_step_chore("own", [button(does=engine.DOES_SNOOZE)]), now - timedelta(minutes=20))
    other = start(manager, one_step_chore("other"), now - timedelta(minutes=10))
    press(manager)
    assert own.steps[0].snoozed_until is not None
    assert own.id in manager.runs and other.id in manager.runs  # nothing was finished


def test_general_buttons_are_listened_to(monkeypatch):
    manager, _ticks = make_manager(monkeypatch)
    calls: list[list[str]] = []
    monkeypatch.setattr(
        manager_module, "async_track_state_change_event", lambda _hass, ids, _cb: calls.append(sorted(ids)) or (lambda: None)
    )
    manager.settings.buttons = [engine.ButtonCfg(BUTTON)]
    manager._watch_triggers()
    assert calls == [[BUTTON]]
