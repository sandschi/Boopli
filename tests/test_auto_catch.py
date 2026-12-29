"""Tests for Auto-Catch: a chore starts by itself when one of its steps is seen (issue #62)."""

from __future__ import annotations

import importlib.util
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest

_DIR = Path(__file__).parents[1] / "custom_components" / "boopli"


def _load(name: str, file: str):
    spec = importlib.util.spec_from_file_location(name, _DIR / file)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


engine = _load("boopli_engine_auto_catch", "engine.py")

UTC = timezone.utc
T0 = datetime(2026, 12, 18, 13, 0, tzinfo=UTC)  # 14:00 in Berlin
BERLIN = timezone(timedelta(hours=1))
WASHER = "sensor.washer_power"


def power_above(value: float) -> "engine.Trigger":
    return engine.Trigger(kind=engine.TRIGGER_STATE, entity_id=WASHER, above=value)


def power_below(value: float) -> "engine.Trigger":
    return engine.Trigger(kind=engine.TRIGGER_STATE, entity_id=WASHER, below=value)


def laundry(**kw) -> "engine.Chore":
    """Sort (by hand), start the washer (finishes by itself), hang up (waits for the washer).

    Both steps with triggers may start the chore by itself; "Fold it" has a trigger but may not.
    """
    return engine.Chore(
        id="laundry",
        name="Laundry",
        questions=[engine.Question("q1", "Are there dark clothes?")],
        steps=[
            engine.Step("sort", "Sort the laundry", size=engine.SIZE_MEDIUM),
            engine.Step("start", "Start the washing machine", triggers=[power_above(10)], starts_chore=True),
            engine.Step("hang", "Hang up the laundry", wait_for=[power_below(5)], only_if="q1", starts_chore=True),
            engine.Step("fold", "Fold it", triggers=[power_above(500)]),
        ],
        **kw,
    )


def titles(run: "engine.Run") -> list[str]:
    return [s.title for s in run.steps]


def status(run: "engine.Run") -> list[str]:
    return [s.status for s in run.steps]


# --- what can catch a chore ----------------------------------------------------


def test_only_the_steps_with_the_switch_can_catch_and_with_both_kinds_of_trigger():
    watches = engine.catch_watches(laundry())
    assert [(step.id, action) for step, _t, action in watches] == [
        ("start", engine.CATCH_FINISH),
        ("hang", engine.CATCH_RELEASE),
    ]


@pytest.mark.parametrize("change", [{"enabled": False}, {"parked": True}])
def test_nothing_catches_a_chore_that_is_switched_off_or_set_aside(change):
    chore = laundry()
    for key, value in change.items():
        setattr(chore, key, value)
    assert engine.catch_watches(chore) == []


def test_a_step_without_the_switch_catches_nothing():
    chore = laundry()
    for step in chore.steps:
        step.starts_chore = False
    assert engine.catch_watches(chore) == []


def test_a_lasting_state_never_catches_only_the_change_does():
    trigger = engine.Trigger(kind=engine.TRIGGER_STATE, entity_id="binary_sensor.window", state="on", mode=engine.MODE_IS)
    caught = engine.catch_trigger(trigger)
    assert caught.mode == engine.MODE_HAPPENS
    watch = engine.TriggerWatch()
    # Already open when Boopli starts watching: that does not count.
    assert not engine.advance_watch(caught, watch, True, T0)
    assert not engine.advance_watch(caught, watch, True, T0 + timedelta(minutes=5))
    # Closed and opened again: now it counts.
    assert not engine.advance_watch(caught, watch, False, T0 + timedelta(minutes=6))
    assert engine.advance_watch(caught, watch, True, T0 + timedelta(minutes=7))
    assert trigger.mode == engine.MODE_IS  # the chore's own trigger is not changed


def test_the_switch_needs_a_trigger_on_that_step():
    chore = engine.Chore(id="c", name="Dust", steps=[engine.Step("a", "Dust the shelf", starts_chore=True)])
    assert engine.validate_chore(chore) == (
        "Step 'Dust the shelf' can only start the chore by itself when it finishes by itself or waits for something."
    )
    assert engine.validate_chore(laundry()) is None


def test_the_switch_is_off_by_default_and_survives_saving():
    assert engine.Step.from_dict({"title": "x"}).starts_chore is False
    again = engine.Chore.from_dict(engine.to_dict(laundry()))
    assert [s.starts_chore for s in again.steps] == [False, True, True, False]


# --- one trigger, several chores -----------------------------------------------


def hit(chore_id: str, step_id: str, key: str = WASHER) -> "engine.CatchHit":
    return engine.CatchHit(chore_id, step_id, engine.CATCH_FINISH, key, "Washer above 10")


def test_one_thing_that_fits_two_chores_starts_none_and_asks():
    start, ask = engine.sort_catches([hit("laundry", "start"), hit("towels", "go"), hit("pills", "take", "tag:box")])
    assert [h.chore_id for h in start] == ["pills"]
    assert [[h.chore_id for h in group] for group in ask] == [["laundry", "towels"]]


def test_a_chore_counts_once_at_its_first_step():
    start, ask = engine.sort_catches([hit("laundry", "start"), hit("laundry", "hang")])
    assert [(h.chore_id, h.step_id) for h in start] == [("laundry", "start")]
    assert ask == []


# --- starting a caught chore -----------------------------------------------------


def test_caught_by_a_finishing_trigger_the_chore_starts_with_that_step_done():
    chore = laundry()
    run, events = engine.start_caught_run(chore, "start", engine.CATCH_FINISH, T0, "Washer above 10", BERLIN)
    # "Sort" is left out; the questions are not asked, so "Hang up" (only on yes) is in.
    assert titles(run) == ["Start the washing machine", "Hang up the laundry", "Fold it"]
    assert status(run) == [engine.STEP_DONE, engine.STEP_WAITING, engine.STEP_PENDING]
    assert run.steps[0].done_by == engine.BY_AUTO
    assert run.caught and run.caught_open and run.caught_held
    assert run.caught_reason == "Washer above 10"
    assert run.questions == [] and not run.questions_open
    started = events[0]
    assert started.name == engine.EVENT_CHORE_STARTED
    assert started.data["caught"] is True and started.data["reason"] == "Washer above 10"


def test_caught_by_a_wait_trigger_it_is_that_steps_turn():
    run, _events = engine.start_caught_run(laundry(), "hang", engine.CATCH_RELEASE, T0, "Washer below 5", BERLIN)
    assert titles(run) == ["Hang up the laundry", "Fold it"]
    assert status(run) == [engine.STEP_ACTIVE, engine.STEP_PENDING]
    assert run.caught_open and not run.caught_held  # nothing was done, so nothing is held


def test_caught_at_the_last_step_the_run_is_over_at_once():
    chore = engine.Chore(
        id="c", name="Dishwasher",
        steps=[engine.Step("a", "Start the dishwasher", triggers=[power_above(10)], starts_chore=True)],
    )
    run, events = engine.start_caught_run(chore, "a", engine.CATCH_FINISH, T0, "x", BERLIN)
    assert run.status == engine.RUN_DONE
    assert not run.caught_open and not run.caught_held
    assert events[-1].name == engine.EVENT_CHORE_DONE


def test_a_step_that_is_gone_starts_nothing():
    with pytest.raises(ValueError):
        engine.start_caught_run(laundry(), "nope", engine.CATCH_FINISH, T0, "x", BERLIN)


def test_the_next_step_ends_wasnt_me_and_pays_the_held_blubs():
    run, _ = engine.start_caught_run(laundry(), "start", engine.CATCH_FINISH, T0, "x", BERLIN)
    assert engine.close_catch(run) is True
    assert not run.caught_open and not run.caught_held
    assert engine.close_catch(run) is False  # only once


# --- the schedule -------------------------------------------------------------------


def scheduled(times: list[str]) -> "engine.Chore":
    chore = laundry(repeat=engine.Repeat(type=engine.REPEAT_SCHEDULE, days={str(d): times for d in range(7)}))
    engine.init_schedule(chore, T0, BERLIN)
    return chore


def test_an_early_catch_counts_as_todays_planned_run():
    chore = scheduled(["18:00"])
    assert chore.next_due == "2026-12-18T17:00:00+00:00"
    run, _ = engine.start_caught_run(chore, "start", engine.CATCH_FINISH, T0, "x", BERLIN)
    assert chore.next_due == "2026-12-19T17:00:00+00:00"  # nothing comes at 18:00 today
    assert run.caught_prev_due == "2026-12-18T17:00:00+00:00"


def test_a_planned_run_tomorrow_stays():
    chore = scheduled(["09:00"])  # today's 09:00 is over: next is tomorrow
    before = chore.next_due
    engine.start_caught_run(chore, "start", engine.CATCH_FINISH, T0, "x", BERLIN)
    assert chore.next_due == before


def test_every_n_days_counts_again_from_this_run():
    chore = laundry(repeat=engine.Repeat(type=engine.REPEAT_EVERY_N_DAYS, every_n_days=3, time="10:00"))
    engine.init_schedule(chore, T0, BERLIN)
    before = chore.next_due
    run, _ = engine.start_caught_run(chore, "start", engine.CATCH_FINISH, T0, "x", BERLIN)
    assert chore.next_due is None
    assert run.caught_prev_due == before


def test_wasnt_me_brings_the_planned_time_back():
    chore = scheduled(["18:00"])
    run, _ = engine.start_caught_run(chore, "start", engine.CATCH_FINISH, T0, "x", BERLIN)
    assert engine.undo_catch(chore, run) is True
    assert chore.next_due == "2026-12-18T17:00:00+00:00"


def test_wasnt_me_is_over_once_the_next_step_is_done():
    chore = scheduled(["18:00"])
    run, _ = engine.start_caught_run(chore, "start", engine.CATCH_FINISH, T0, "x", BERLIN)
    engine.close_catch(run)
    assert engine.undo_catch(chore, run) is False
    assert chore.next_due == "2026-12-19T17:00:00+00:00"


# --- the phones -----------------------------------------------------------------------


def test_the_caught_message_has_wasnt_me():
    payload = engine.caught_payload("run1", "Laundry", "Washer above 10")
    assert payload["message"] == "Started by itself: Washer above 10."
    assert payload["data"]["tag"] == "boopli-run1-c"
    (button,) = payload["data"]["actions"]
    assert button["title"] == "Wasn't me"
    assert engine.parse_action(button["action"]) == (engine.ACTION_WASNT_ME, "run1", engine.CAUGHT_STEP)


def test_which_chore_has_one_button_per_chore():
    question = engine.CatchQuestion(
        id="q9", reason="Washer above 10", asked_at=engine.fmt_ts(T0),
        options=[engine.CatchOption("laundry", "Laundry", "start", engine.CATCH_FINISH),
                 engine.CatchOption("towels", "Wash towels", "go", engine.CATCH_FINISH)],
    )
    payload = engine.catch_question_payload(question)
    assert payload["message"] == "Washer above 10. Which chore is this?"
    actions = payload["data"]["actions"]
    assert [a["title"] for a in actions] == ["Laundry", "Wash towels", "None of these"]
    assert engine.parse_action(actions[1]["action"]) == (engine.ACTION_CATCH, "q9", "towels")
    assert engine.parse_action(actions[2]["action"]) == (engine.ACTION_CATCH, "q9", engine.CATCH_NONE)


def test_three_chores_fill_the_buttons_without_none_of_these():
    question = engine.CatchQuestion(
        id="q9", reason="r", asked_at=engine.fmt_ts(T0),
        options=[engine.CatchOption(f"c{i}", f"Chore {i}", "s", engine.CATCH_FINISH) for i in range(3)],
    )
    actions = engine.catch_question_payload(question)["data"]["actions"]
    assert [a["title"] for a in actions] == ["Chore 0", "Chore 1", "Chore 2"]


def test_a_chore_id_with_underscores_survives_the_phone_button():
    action = engine.action_id(engine.ACTION_CATCH, "q9", "wash_the_towels")
    assert engine.parse_action(action) == (engine.ACTION_CATCH, "q9", "wash_the_towels")


def test_more_chores_than_buttons_leaves_room_to_open_boopli():
    question = engine.CatchQuestion(
        id="q9", reason="r", asked_at=engine.fmt_ts(T0),
        options=[engine.CatchOption(f"c{i}", f"Chore {i}", "s", engine.CATCH_FINISH) for i in range(4)],
    )
    actions = engine.catch_question_payload(question)["data"]["actions"]
    assert [a["title"] for a in actions] == ["Chore 0", "Chore 1", "Open Boopli"]


def test_an_unanswered_question_goes_away_after_two_hours():
    question = engine.CatchQuestion(id="q", reason="r", asked_at=engine.fmt_ts(T0))
    assert not engine.catch_question_expired(question, T0 + timedelta(minutes=119))
    assert engine.catch_question_expired(question, T0 + timedelta(hours=2))
    again = engine.CatchQuestion.from_dict(engine.to_dict(question))
    assert again == question


def test_none_of_these_cannot_be_mistaken_for_a_chore_called_none():
    question = engine.CatchQuestion("q9", "r", "2026-12-18T10:00:00+00:00", [
        engine.CatchOption("none", "None", "s", engine.CATCH_FINISH),
        engine.CatchOption("wash_clothes", "Wash", "s", engine.CATCH_FINISH),
    ])
    actions = [a["action"] for a in engine.catch_question_payload(question, {})["data"]["actions"]]
    assert len(set(actions)) == len(actions)
    assert [engine.parse_action(a)[2] for a in actions] == ["none", "wash_clothes", ""]


def test_back_from_away_the_time_wasnt_me_puts_back_starts_over_too():
    tz = timezone.utc
    chore = engine.Chore(id="dish", name="Dishwasher", steps=[engine.Step("s", "Start")],
                         repeat=engine.Repeat(type=engine.REPEAT_EVERY_N_DAYS, every_n_days=3, time="18:00"))
    caught_at = datetime(2026, 12, 10, 14, 0, tzinfo=tz)
    run, _ = engine.start_caught_run(chore, "s", engine.CATCH_RELEASE, caught_at, "x", tz)
    run.caught_prev_due = engine.fmt_ts(datetime(2026, 12, 10, 18, 0, tzinfo=tz))
    now = datetime(2026, 12, 18, 9, 0, tzinfo=tz)
    away = engine.Away(active=True, began_at=engine.fmt_ts(datetime(2026, 12, 11, tzinfo=tz)))
    engine.return_from_away(away, engine.Progress(), [run], [chore], now, tz)
    assert engine.parse_ts(run.caught_prev_due) > now


def test_each_phone_only_gets_the_buttons_of_its_own_chores():
    question = engine.CatchQuestion(
        id="q9", reason="r", asked_at=engine.fmt_ts(T0),
        options=[engine.CatchOption("laundry", "Laundry", "start", engine.CATCH_FINISH),
                 engine.CatchOption("towels", "Wash towels", "go", engine.CATCH_FINISH)],
    )
    actions = engine.catch_question_payload(question, {}, ["towels"])["data"]["actions"]
    assert [a["title"] for a in actions] == ["Wash towels", "None of these"]
    again = engine.CatchQuestion.from_dict(engine.to_dict(
        engine.CatchQuestion("q9", "r", engine.fmt_ts(T0), question.options, {"mobile_app_anna": ["towels"]})))
    assert again.sent == {"mobile_app_anna": ["towels"]}
