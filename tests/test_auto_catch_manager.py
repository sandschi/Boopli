"""Auto-Catch in the manager: presses and scans (issue #62)."""

from __future__ import annotations

import sys
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock

sys.path.insert(0, str(Path(__file__).parents[1]))

from custom_components.boopli import engine, manager as manager_module  # noqa: E402
from homeassistant.util import dt as dt_util  # noqa: E402

BUTTON = "event.kitchen_button"
TAG = "tag-feed"


def make_manager(monkeypatch):
    manager = manager_module.BoopliManager(MagicMock())
    manager.hass.states.get.return_value = None
    manager.hass.async_create_task = lambda coro: coro.close()  # no phones here
    ticks: list[int] = []
    monkeypatch.setattr(manager, "_tick", lambda: ticks.append(1))
    monkeypatch.setattr(manager, "_save", lambda: None)
    return manager, ticks


def chore(chore_id: str, trigger: engine.Trigger) -> engine.Chore:
    return engine.Chore(
        id=chore_id,
        name=chore_id,
        steps=[engine.Step(f"{chore_id}-s", "Feed the cat", triggers=[trigger], starts_chore=True)],
    )


def press(manager) -> None:
    state = lambda s: SimpleNamespace(state=s, attributes={"event_type": "press"})  # noqa: E731
    manager._trigger_entity_changed(
        SimpleNamespace(data={"entity_id": BUTTON, "old_state": state("2026-12-18T10:00:00"), "new_state": state("2026-12-18T10:05:00")})
    )


def test_a_press_that_fits_two_chores_asks_and_the_question_is_saved(monkeypatch):
    manager, ticks = make_manager(monkeypatch)
    button = engine.Trigger(kind=engine.TRIGGER_BUTTON, entity_id=BUTTON)
    manager.chores = {"a": chore("a", button), "b": chore("b", button)}
    press(manager)
    assert manager.runs == {}
    assert [sorted(o.chore_id for o in q.options) for q in manager.catch_questions] == [["a", "b"]]
    assert ticks, "the question must be saved and shown"


def test_a_scan_that_finishes_a_chore_does_not_catch_it_again(monkeypatch):
    manager, _ticks = make_manager(monkeypatch)
    tag = engine.Trigger(kind=engine.TRIGGER_TAG, tag_id=TAG)
    manager.chores = {"cat": chore("cat", tag)}
    run, _ = engine.start_run(manager.chores["cat"], dt_util.utcnow())
    manager.runs = {run.id: run}
    manager._tag_scanned(SimpleNamespace(data={"tag_id": TAG}))
    assert manager.runs == {}  # finished, and not started a second time
    assert manager.progress.stats.get(engine.STAT_CHORE_DONE) == 1


def test_a_press_that_finishes_a_chore_does_not_catch_it_again(monkeypatch):
    manager, _ticks = make_manager(monkeypatch)
    button = engine.Trigger(kind=engine.TRIGGER_BUTTON, entity_id=BUTTON)
    manager.chores = {"cat": chore("cat", button)}
    run, _ = engine.start_run(manager.chores["cat"], dt_util.utcnow())
    manager.runs = {run.id: run}
    press(manager)
    assert manager.runs == {}
    assert manager.progress.stats.get(engine.STAT_CHORE_DONE) == 1


def test_a_press_with_the_chore_not_running_catches_it(monkeypatch):
    manager, _ticks = make_manager(monkeypatch)
    button = engine.Trigger(kind=engine.TRIGGER_BUTTON, entity_id=BUTTON)
    manager.chores = {"cat": chore("cat", button)}
    press(manager)
    # one step: caught and over at once, its Blubs come right away
    assert manager.runs == {}
    assert manager.progress.stats.get(engine.STAT_CHORE_DONE) == 1
