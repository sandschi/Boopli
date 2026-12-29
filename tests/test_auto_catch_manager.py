"""Auto-Catch in the manager: presses and scans (issue #62)."""

from __future__ import annotations

import asyncio
import sys
from datetime import timedelta
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest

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


# --- found by the CodeRabbit review on PR 64 ---------------------------------------------

SENSOR = "sensor.dishwasher_power"


class States:
    """A tiny stand-in for hass.states: set a value, read it back."""

    def __init__(self):
        self.values: dict[str, str] = {}

    def get(self, entity_id):
        value = self.values.get(entity_id)
        return None if value is None else SimpleNamespace(state=value, last_changed=None, attributes={})


def dishwasher() -> engine.Chore:
    """Start it (power above 10, may start the chore), then empty it (finishes when the door opens)."""
    return engine.Chore(
        id="dish",
        name="Dishwasher",
        steps=[
            engine.Step("start", "Start the dishwasher", starts_chore=True,
                        triggers=[engine.Trigger(kind=engine.TRIGGER_STATE, entity_id=SENSOR, above=10)]),
            engine.Step("empty", "Empty it",
                        triggers=[engine.Trigger(kind=engine.TRIGGER_STATE, entity_id="binary_sensor.door", state="on")]),
        ],
    )


def state_manager(monkeypatch):
    manager, _ticks = make_manager(monkeypatch)
    manager.hass.states = States()
    return manager


def look(manager) -> None:
    """One pass of what a tick does for catching, then the first look after runs ended."""
    now = dt_util.utcnow()
    manager._announce(manager._auto_catch(now, []))
    manager._prime_catch_watches(now)


def test_after_a_run_ends_by_itself_the_next_real_start_is_caught(monkeypatch):
    manager = state_manager(monkeypatch)
    manager.chores = {"dish": dishwasher()}
    manager.hass.states.values = {SENSOR: "2", "binary_sensor.door": "off"}
    run, _ = engine.start_run(manager.chores["dish"], dt_util.utcnow())
    manager.runs = {run.id: run}
    look(manager)  # running: nothing is watched for catching
    assert manager._catch_watches == {}
    # the run ends because something finished it by itself; the tick then takes a first look
    del manager.runs[run.id]
    manager._prime_catch_watches(dt_util.utcnow())
    manager.hass.states.values[SENSOR] = "1200"  # the next day: the dishwasher starts
    look(manager)
    (caught,) = manager.runs.values()
    assert caught.caught and caught.steps[0].status == engine.STEP_DONE


def test_changing_a_condition_does_not_catch_without_a_change_outside(monkeypatch):
    manager = state_manager(monkeypatch)
    manager.chores = {"dish": dishwasher()}
    manager.hass.states.values = {SENSOR: "8"}
    look(manager)  # 8 is not above 10
    manager.chores["dish"].steps[0].triggers[0].above = 5  # now 8 counts, but nothing happened
    look(manager)
    assert manager.runs == {}


def test_wasnt_me_keeps_a_schedule_that_was_changed_meanwhile(monkeypatch):
    manager = state_manager(monkeypatch)
    chore = manager.save_chore({**engine.to_dict(dishwasher()), "repeat": {"type": "schedule", "days": {str(d): ["23:59"] for d in range(7)}}})
    run, _ = engine.start_caught_run(chore, "start", engine.CATCH_FINISH, dt_util.utcnow(), "x", manager.tz)
    manager.runs = {run.id: run}
    manager.save_chore({**engine.to_dict(chore), "repeat": {"type": "none"}})  # on demand from now on
    order = run_wasnt_me(manager, run.id)
    assert manager.chores["dish"].next_due is None
    assert order == ["saved", "boopli_catch_undone"]


def run_wasnt_me(manager, run_id: str, fails: bool | str = False) -> list[str]:
    """Tap "Wasn't me" with a disk that works (or not). Return what happened, in order."""
    order: list[str] = []

    async def save(_data):
        order.append("saved")
        if fails == "folder":
            raise PermissionError("no storage folder")
        manager._store.write_error = OSError("disk full") if fails else None

    manager._store = MagicMock()
    manager._store.async_save = save
    manager.hass.bus.async_fire.side_effect = lambda name, _data: order.append(name)
    try:
        asyncio.run(manager.async_wasnt_me(run_id))
    except manager_module.BoopliError:
        order.append("error")
    return order


def test_wasnt_me_tells_automations_only_after_it_is_saved(monkeypatch):
    manager = state_manager(monkeypatch)
    manager.chores = {"dish": dishwasher()}
    run, _ = engine.start_caught_run(manager.chores["dish"], "start", engine.CATCH_FINISH, dt_util.utcnow(), "x", manager.tz)
    manager.runs = {run.id: run}
    assert run_wasnt_me(manager, run.id) == ["saved", "boopli_catch_undone"]
    assert manager.runs == {}


def test_an_answer_after_the_chore_was_done_the_usual_way_starts_nothing(monkeypatch):
    manager = state_manager(monkeypatch)
    manager.chores = {"dish": dishwasher()}
    asked = dt_util.utcnow() - timedelta(minutes=30)
    manager.catch_questions = [
        engine.CatchQuestion("q1", "r", engine.fmt_ts(asked),
                             [engine.CatchOption("dish", "Dishwasher", "start", engine.CATCH_FINISH)])
    ]
    manager.history = [engine.HistoryEntry(ts=engine.fmt_ts(asked + timedelta(minutes=10)), kind=engine.EVENT_CHORE_DONE,
                                           chore_id="dish", chore_name="Dishwasher", run_id="old")]
    manager.answer_catch("q1", "dish")
    assert manager.runs == {} and manager.catch_questions == []


def test_an_answer_with_nothing_done_since_still_starts_the_chore(monkeypatch):
    manager = state_manager(monkeypatch)
    manager.chores = {"dish": dishwasher()}
    manager.catch_questions = [
        engine.CatchQuestion("q1", "r", engine.fmt_ts(dt_util.utcnow()),
                             [engine.CatchOption("dish", "Dishwasher", "start", engine.CATCH_FINISH)])
    ]
    manager.answer_catch("q1", "dish")
    assert [r.chore_id for r in manager.runs.values()] == ["dish"]


def test_importing_chores_moves_the_time_wasnt_me_puts_back(monkeypatch):
    manager = state_manager(monkeypatch)
    manager.chores = {"dish": dishwasher()}
    run, _ = engine.start_caught_run(manager.chores["dish"], "start", engine.CATCH_FINISH, dt_util.utcnow(), "x", manager.tz)
    run.caught_prev_due = "2020-01-01T10:00:00+00:00"  # the plan from before the import
    manager.runs = {run.id: run}
    imported = dishwasher()
    imported.next_due = engine.fmt_ts(dt_util.utcnow() + timedelta(days=2))
    monkeypatch.setattr(manager, "_read_backup", lambda _d, _p: SimpleNamespace(settings=None, chores=[imported], home=None, progress=None))
    monkeypatch.setattr(engine, "settle_imported_chore", lambda *_a: None)
    monkeypatch.setattr(manager, "_watch_presence", lambda: None)
    monkeypatch.setattr(manager, "_watch_lights", lambda: None)
    manager._store = MagicMock()
    manager.import_backup({}, ["chores"])
    assert manager.runs[run.id].caught_prev_due == imported.next_due


def test_an_old_question_does_not_start_a_step_that_may_no_longer_start_it(monkeypatch):
    manager = state_manager(monkeypatch)
    manager.chores = {"dish": dishwasher()}
    manager.catch_questions = [
        engine.CatchQuestion("q1", "r", engine.fmt_ts(dt_util.utcnow()),
                             [engine.CatchOption("dish", "Dishwasher", "start", engine.CATCH_FINISH)])
    ]
    manager.chores["dish"].steps[0].starts_chore = False  # switched off since
    manager.answer_catch("q1", "dish")
    assert manager.runs == {} and manager.catch_questions == []


def test_setting_a_part_aside_confirms_the_catch(monkeypatch):
    manager = state_manager(monkeypatch)
    chore = engine.Chore(
        id="room", name="Living room",
        steps=[
            engine.Step("a", "Start the robot", starts_chore=True, group="Floor",
                        triggers=[engine.Trigger(kind=engine.TRIGGER_STATE, entity_id=SENSOR, above=10)]),
            engine.Step("b", "Empty the bin", group="Floor"),
            engine.Step("c", "Dust the desk", group="Desk"),
        ],
    )
    manager.chores = {"room": chore}
    run, _ = engine.start_caught_run(chore, "a", engine.CATCH_FINISH, dt_util.utcnow(), "x", manager.tz)
    manager.runs = {run.id: run}
    blubs = manager.progress.blubs
    manager.park_part(run.id, "Desk", "any")
    assert not run.caught_open
    assert manager.progress.blubs > blubs  # the held Blubs came


def test_wasnt_me_takes_nothing_back_when_the_save_fails(monkeypatch):
    manager = state_manager(monkeypatch)
    manager.chores = {"dish": dishwasher()}
    manager.chores["dish"].next_due = "2026-12-18T18:00:00+00:00"
    run, _ = engine.start_caught_run(manager.chores["dish"], "start", engine.CATCH_FINISH, dt_util.utcnow(), "x", manager.tz)
    run.caught_prev_due = "2026-12-18T18:00:00+00:00"
    manager.chores["dish"].next_due = "2026-12-19T18:00:00+00:00"
    manager.runs = {run.id: run}
    manager.history = [engine.HistoryEntry(ts=run.started_at, kind=engine.EVENT_STEP_DONE, chore_id="dish",
                                           chore_name="Dishwasher", run_id=run.id)]
    assert run_wasnt_me(manager, run.id, fails=True) == ["saved", "error"]  # no catch_undone
    assert list(manager.runs) == [run.id]
    assert [h.run_id for h in manager.history] == [run.id]
    assert manager.chores["dish"].next_due == "2026-12-19T18:00:00+00:00"


def test_skipping_a_round_takes_the_chore_out_of_an_open_question(monkeypatch):
    manager = state_manager(monkeypatch)
    manager.chores = {"dish": dishwasher(), "wash": dishwasher()}
    manager.chores["wash"].id = "wash"
    manager.catch_questions = [
        engine.CatchQuestion("q1", "r", engine.fmt_ts(dt_util.utcnow()), [
            engine.CatchOption("dish", "Dishwasher", "start", engine.CATCH_FINISH),
            engine.CatchOption("wash", "Washer", "start", engine.CATCH_FINISH),
        ])
    ]
    monkeypatch.setattr(engine, "skip_round", lambda *_a: None)
    manager.skip_round("dish")
    assert [o.chore_id for o in manager.catch_questions[0].options] == ["wash"]
    manager.answer_catch("q1", "dish")
    assert manager.runs == {}


def test_wasnt_me_takes_nothing_back_when_the_storage_folder_fails(monkeypatch):
    manager = state_manager(monkeypatch)
    manager.chores = {"dish": dishwasher()}
    run, _ = engine.start_caught_run(manager.chores["dish"], "start", engine.CATCH_FINISH, dt_util.utcnow(), "x", manager.tz)
    manager.runs = {run.id: run}
    assert run_wasnt_me(manager, run.id, fails="folder") == ["saved", "error"]
    assert list(manager.runs) == [run.id]


def test_skipping_a_round_clears_the_question_on_the_phone(monkeypatch):
    manager = state_manager(monkeypatch)
    manager.chores = {"dish": dishwasher(), "wash": dishwasher()}
    manager.chores["wash"].id = "wash"
    manager.catch_questions = [
        engine.CatchQuestion("q1", "r", engine.fmt_ts(dt_util.utcnow()), [
            engine.CatchOption("dish", "Dishwasher", "start", engine.CATCH_FINISH),
            engine.CatchOption("wash", "Washer", "start", engine.CATCH_FINISH),
        ])
    ]
    cleared = []
    manager.nudger = MagicMock()
    manager.nudger.async_clear_catch_question = lambda qid: cleared.append(qid) or asyncio.sleep(0)
    manager.hass.async_create_task = lambda coro: coro.close()
    monkeypatch.setattr(engine, "skip_round", lambda *_a: None)
    manager.skip_round("dish")
    assert cleared == ["q1"]
    assert len(manager.catch_questions) == 1  # still on Today


def two_chore_question(manager) -> None:
    second = dishwasher()
    second.id, second.name = "dish2", "Dishwasher 2"
    manager.chores = {"dish": dishwasher(), "dish2": second}
    manager.catch_questions = [
        engine.CatchQuestion("q1", "r", engine.fmt_ts(dt_util.utcnow()),
                             [engine.CatchOption("dish", "Dishwasher", "start", engine.CATCH_FINISH),
                              engine.CatchOption("dish2", "Dishwasher 2", "start", engine.CATCH_FINISH)],
                             {"mobile_app_anna": ["dish"], "mobile_app_ben": ["dish", "dish2"]})
    ]


def test_a_phone_cannot_pick_a_chore_it_was_not_offered(monkeypatch):
    manager = state_manager(monkeypatch)
    two_chore_question(manager)
    manager.answer_catch("q1", "dish2", phones={"mobile_app_anna"})
    assert manager.runs == {} and len(manager.catch_questions) == 1  # ignored: the question stays
    manager.answer_catch("q1", "dish2", phones={"mobile_app_stranger"})
    assert manager.runs == {} and len(manager.catch_questions) == 1
    manager.answer_catch("q1", "dish2", phones={"mobile_app_ben"})
    assert [r.chore_id for r in manager.runs.values()] == ["dish2"] and manager.catch_questions == []


def test_none_of_these_on_a_phone_only_rules_out_its_own_chores(monkeypatch):
    manager = state_manager(monkeypatch)
    two_chore_question(manager)
    manager.answer_catch("q1", engine.CATCH_NONE, phones={"mobile_app_anna"})
    assert [[o.chore_id for o in q.options] for q in manager.catch_questions] == [["dish2"]]
    manager.answer_catch("q1", "dish2", phones={"mobile_app_ben"})
    assert [r.chore_id for r in manager.runs.values()] == ["dish2"]


def test_the_question_goes_to_each_phone_with_only_its_own_chores(monkeypatch):
    manager = state_manager(monkeypatch)
    two_chore_question(manager)
    question = manager.catch_questions[0]
    anna, ben = SimpleNamespace(service="mobile_app_anna"), SimpleNamespace(service="mobile_app_ben")
    phones = {"dish": [anna, ben], "dish2": [ben]}
    monkeypatch.setattr(manager.nudger, "_phones_for_message", lambda c, where: phones[c.id])
    assert manager.nudger.catch_question_targets(question) == {"mobile_app_anna": ["dish"], "mobile_app_ben": ["dish", "dish2"]}
    sent: list[tuple[str, list[str]]] = []

    async def notify(service, payload):
        sent.append((service, [a["title"] for a in payload["data"]["actions"]]))

    monkeypatch.setattr(manager.nudger, "_texts", lambda: {})
    monkeypatch.setattr(manager.nudger, "_notify", notify)
    asyncio.run(manager.nudger.async_send_catch_question(question))
    assert sent == [("mobile_app_anna", ["Dishwasher", "None of these"]),
                    ("mobile_app_ben", ["Dishwasher", "Dishwasher 2", "None of these"])]


def test_a_tap_knows_the_phones_of_the_person_who_tapped(monkeypatch):
    manager = state_manager(monkeypatch)
    entries = [SimpleNamespace(data={"user_id": "u1", "device_name": "Anna's Pixel"}),
               SimpleNamespace(data={"user_id": "u2", "device_name": "Ben"})]
    manager.hass.config_entries.async_entries = lambda domain: entries if domain == "mobile_app" else []
    assert manager.nudger.phone_services_of("u1") == {"mobile_app_anna_s_pixel"}
    assert manager.nudger.phone_services_of(None) == set()


def test_an_old_button_for_a_skipped_chore_leaves_the_question_for_the_others(monkeypatch):
    manager = state_manager(monkeypatch)
    two_chore_question(manager)
    manager._retire_from_questions("dish")
    manager.answer_catch("q1", "dish", phones={"mobile_app_anna"})
    assert manager.runs == {} and [[o.chore_id for o in q.options] for q in manager.catch_questions] == [["dish2"]]
    manager.answer_catch("q1", "dish2", phones={"mobile_app_ben"})
    assert [r.chore_id for r in manager.runs.values()] == ["dish2"]


def test_picking_a_chore_that_may_no_longer_start_leaves_the_others_their_choice(monkeypatch):
    manager = state_manager(monkeypatch)
    two_chore_question(manager)
    manager.chores["dish"].enabled = False
    manager.answer_catch("q1", "dish", phones={"mobile_app_anna"})
    assert manager.runs == {} and [[o.chore_id for o in q.options] for q in manager.catch_questions] == [["dish2"]]
    manager.answer_catch("q1", "dish2", phones={"mobile_app_ben"})
    assert [r.chore_id for r in manager.runs.values()] == ["dish2"] and manager.catch_questions == []


# --- found by the CodeRabbit review on PR 70 ---------------------------------------------


def washer(chore_id: str, *above: float, for_minutes: int = 0) -> engine.Chore:
    """Two steps, so that a caught chore stays a run; the first is caught above each of the values."""
    return engine.Chore(
        id=chore_id,
        name=chore_id,
        steps=[
            engine.Step(f"{chore_id}-start", "Start it", starts_chore=True,
                        triggers=[engine.Trigger(kind=engine.TRIGGER_STATE, entity_id=SENSOR, above=a, for_minutes=for_minutes)
                                  for a in above]),
            engine.Step(f"{chore_id}-empty", "Empty it"),
        ],
    )


def readings(manager, *values: str | None) -> None:
    for value in values:
        if value is None:
            manager.hass.states.values.pop(SENSOR, None)
        else:
            manager.hass.states.values[SENSOR] = value
        look(manager)


@pytest.mark.parametrize("gap", ["unavailable", "unknown", None])
def test_a_sensor_that_drops_out_and_comes_back_catches_nothing(monkeypatch, gap):
    manager = state_manager(monkeypatch)
    manager.chores = {"w": washer("w", 10)}
    readings(manager, "1200", gap, "1200", gap, gap, "1200")
    assert manager.runs == {}
    readings(manager, "2", gap, "1200")  # it went off, and is really on again
    assert [r.chore_id for r in manager.runs.values()] == ["w"]


@pytest.mark.parametrize("gap", ["unavailable", "unknown", None])
def test_after_a_restart_the_first_real_reading_catches_nothing(monkeypatch, gap):
    manager = state_manager(monkeypatch)
    manager.chores = {"w": washer("w", 10)}
    readings(manager, gap, gap, "1200")
    assert manager.runs == {}
    readings(manager, "2", "1200")
    assert len(manager.runs) == 1


def test_a_late_sensor_that_is_off_is_looked_at_so_the_next_start_counts(monkeypatch):
    manager = state_manager(monkeypatch)
    ticks: list[int] = []
    monkeypatch.setattr(manager, "_tick", lambda: (ticks.append(1), look(manager)))
    manager.chores = {"w": washer("w", 10)}
    readings(manager, "unavailable")
    for value in ("2", "1200"):  # only the events tell Boopli about it
        manager.hass.states.values[SENSOR] = value
        manager._triggers_changed(lambda t: t.entity_id == SENSOR, lambda _t: False, value, lambda: "Washer")
    assert len(manager.runs) == 1


def test_a_gap_starts_the_minutes_again(monkeypatch):
    manager = state_manager(monkeypatch)
    manager.chores = {"w": washer("w", 10, for_minutes=10)}
    start = dt_util.utcnow()

    def at(minute: int, value: str) -> list:
        manager.hass.states.values[SENSOR] = value
        wakeups: list = []
        manager._auto_catch(start + timedelta(minutes=minute), wakeups)
        return wakeups

    at(0, "2")
    assert at(1, "1200") == [start + timedelta(minutes=11)]
    assert at(5, "unavailable") == []
    assert at(8, "1200") == [start + timedelta(minutes=18)]
    at(12, "1200")
    assert manager.runs == {}
    at(18, "1200")
    assert len(manager.runs) == 1


def test_a_step_that_waits_for_a_change_is_not_finished_by_a_dropout(monkeypatch):
    manager = state_manager(monkeypatch)
    trigger = engine.Trigger(kind=engine.TRIGGER_STATE, entity_id=SENSOR, above=10, mode=engine.MODE_HAPPENS)
    waiting = engine.Chore(id="c", name="c", steps=[engine.Step("s", "Start it", triggers=[trigger])])
    run, _ = engine.start_run(waiting, dt_util.utcnow())
    manager.chores, manager.runs = {"c": waiting}, {run.id: run}
    for value in ("unavailable", "1200", "unavailable", "1200"):
        manager.hass.states.values[SENSOR] = value
        manager._auto_finish(dt_util.utcnow(), [])
    assert run.id in manager.runs
    for value in ("2", "1200"):
        manager.hass.states.values[SENSOR] = value
        manager._auto_finish(dt_util.utcnow(), [])
    assert manager.runs == {}


@pytest.mark.parametrize("second", [(10, 20), (10,)])
def test_two_conditions_on_one_sensor_ask_only_once(monkeypatch, second):
    manager = state_manager(monkeypatch)
    manager.chores = {"a": washer("a", 10, 20), "b": washer("b", *second)}
    readings(manager, "2", "1200", "1200", "1200")
    assert len(manager.catch_questions) == 1
    assert manager.runs == {}
