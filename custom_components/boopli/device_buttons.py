"""Buttons that have no entity of their own: remotes that only report "device triggers".

A Zigbee2MQTT or ZHA remote often has no event entity. Home Assistant still knows its presses as
device triggers, the ones an automation offers under "Device". This module lists those remotes,
listens to the presses Boopli needs, and keeps trying while a remote is not ready yet (after a
restart its integration may start later than Boopli).
"""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Callable, Iterable
from typing import Any

from homeassistant.components.device_automation import DeviceAutomationType, async_get_device_automations
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers import device_registry as dr, entity_registry as er, trigger as trigger_helper
from homeassistant.helpers.event import async_call_later

from . import engine
from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)

RETRY_SECONDS = (10, 30, 60, 300)  # the last one repeats
# Event entities that are no button: they do not make a remote "already covered" by an entity.
NO_BUTTON_EVENTS = ("motion", "doorbell")


def device_name(hass: HomeAssistant, device_id: str) -> str:
    """The name of a device as the person sees it, or its id when it is gone."""
    device = dr.async_get(hass).async_get(device_id)
    return str((device.name_by_user or device.name) if device else "") or device_id


def _press_of(config: dict[str, Any]) -> str:
    """The press a device trigger stands for, or "" when it is not a button press.

    Triggers of an entity (a battery, a light) carry its id. A press always names what was pressed
    and how (type and subtype); "device offline" and the like name the same thing twice or only one.
    """
    kind, subtype = str(config.get("type") or ""), str(config.get("subtype") or "")
    if config.get("entity_id") or not kind or not subtype or kind == subtype:
        return ""
    return engine.join_press(str(config.get("domain") or ""), kind, subtype)


def _has_button_entity(hass: HomeAssistant, device_id: str) -> bool:
    """Whether a device has an event entity for its presses: that one is in the list already."""
    return any(
        entry.domain == "event" and (entry.device_class or entry.original_device_class) not in NO_BUTTON_EVENTS
        for entry in er.async_entries_for_device(er.async_get(hass), device_id)
    )


async def async_list_device_buttons(hass: HomeAssistant, keep: Iterable[str] = ()) -> list[dict[str, Any]]:
    """The remotes that have presses but no entity for them: [{device_id, name, presses}].

    `keep` are devices Boopli uses already: they stay in the list, even with an entity by now.
    """
    kept = set(keep)
    found: list[dict[str, Any]] = []
    for device_id, configs in (await async_get_device_automations(hass, DeviceAutomationType.TRIGGER)).items():
        presses = list(dict.fromkeys(p for p in map(_press_of, configs) if p))
        if presses and (device_id in kept or not _has_button_entity(hass, device_id)):
            found.append({"device_id": device_id, "name": device_name(hass, device_id), "presses": presses})
    return sorted(found, key=lambda d: d["name"].casefold())


async def _async_press_configs(hass: HomeAssistant, device_id: str) -> dict[str, dict[str, Any]]:
    """The device triggers of one remote, by press. Empty when the remote is not there (yet)."""
    if dr.async_get(hass).async_get(device_id) is None:
        return {}
    configs = (await async_get_device_automations(hass, DeviceAutomationType.TRIGGER, [device_id])).get(device_id, [])
    result: dict[str, dict[str, Any]] = {}
    for config in configs:
        if press := _press_of(config):
            result.setdefault(press, {k: v for k, v in config.items() if k != "metadata"})
    return result


async def _async_attach(
    hass: HomeAssistant, config: dict[str, Any], pressed: Callable[[], None]
) -> CALLBACK_TYPE | None:
    """Listen to one device trigger. None when Home Assistant could not set it up."""

    @callback
    def fired(_variables: dict[str, Any], _context: Any = None) -> None:
        pressed()

    def log(_level: int, message: str, **kwargs: Any) -> None:
        _LOGGER.debug("Button of a device: %s", message, **kwargs)

    valid = await trigger_helper.async_validate_trigger_config(hass, [config])
    return await trigger_helper.async_initialize_triggers(hass, valid, fired, DOMAIN, "Boopli button", log)


async def async_listen_to_device(
    hass: HomeAssistant, device_id: str, heard: Callable[[str], None]
) -> CALLBACK_TYPE | None:
    """Listen to every press of one remote ("press it now"). None when there is nothing to listen to."""
    removes: list[CALLBACK_TYPE] = []

    @callback
    def stop() -> None:
        while removes:
            removes.pop()()

    try:
        for press, config in (await _async_press_configs(hass, device_id)).items():
            if remove := await _async_attach(hass, config, lambda press=press: heard(press)):
                removes.append(remove)
    except asyncio.CancelledError:
        stop()
        raise
    except Exception:  # noqa: BLE001 - every integration has its own errors; the panel says it did not work
        _LOGGER.debug("Could not listen to device %s", device_id, exc_info=True)
        stop()
    return stop if removes else None


class DeviceButtons:
    """Listens to the presses Boopli needs right now, and tries again while a remote is not ready."""

    def __init__(self, hass: HomeAssistant, pressed: Callable[[str, str], None]) -> None:
        self.hass = hass
        self._pressed = pressed  # called with (device id, press)
        self._wanted: frozenset[tuple[str, str]] = frozenset()
        self._removes: dict[tuple[str, str], CALLBACK_TYPE] = {}
        self._task: asyncio.Task[None] | None = None
        self._unsub_retry: CALLBACK_TYPE | None = None
        self._attempt = 0

    @callback
    def watch(self, wanted: frozenset[tuple[str, str]]) -> None:
        """Set what to listen to: pairs of a device and a press."""
        if wanted == self._wanted:
            return
        self._wanted = wanted
        for key in [k for k in self._removes if k not in wanted]:
            self._remove(key)
        self._attempt = 0
        self._start()

    @callback
    def stop(self) -> None:
        self._wanted = frozenset()
        self._cancel_retry()
        if self._task:
            self._task.cancel()
            self._task = None
        for key in list(self._removes):
            self._remove(key)

    def _remove(self, key: tuple[str, str]) -> None:
        try:
            self._removes.pop(key)()
        except Exception:  # noqa: BLE001 - the remote's integration may be gone already
            _LOGGER.debug("Could not stop listening to %s", key, exc_info=True)

    def _cancel_retry(self) -> None:
        if self._unsub_retry:
            self._unsub_retry()
            self._unsub_retry = None

    def _missing(self) -> list[tuple[str, str]]:
        return sorted(k for k in self._wanted if k not in self._removes)

    @callback
    def _start(self) -> None:
        self._cancel_retry()
        if self._task or not self._missing():
            return  # a running task looks again before it ends
        # Not eager: a remote that is gone is answered at once, and the task would end before it is stored here.
        self._task = self.hass.async_create_background_task(
            self._async_attach_missing(), "boopli device buttons", eager_start=False
        )

    async def _async_attach_missing(self) -> None:
        tried: set[tuple[str, str]] = set()
        while todo := [k for k in self._missing() if k not in tried]:  # it may have grown while we waited
            key = todo[0]
            tried.add(key)
            remove = await self._async_attach_one(*key)
            if remove is None:
                continue
            if key in self._wanted:
                self._removes[key] = remove
            else:
                remove()  # no longer needed
        self._task = None
        if self._missing():
            delay = RETRY_SECONDS[min(self._attempt, len(RETRY_SECONDS) - 1)]
            self._attempt += 1
            self._unsub_retry = async_call_later(self.hass, delay, self._retry)

    async def _async_attach_one(self, device_id: str, press: str) -> CALLBACK_TYPE | None:
        try:
            config = (await _async_press_configs(self.hass, device_id)).get(press)
            if config is None:
                return None
            return await _async_attach(self.hass, config, lambda: self._pressed(device_id, press))
        except Exception:  # noqa: BLE001 - every integration has its own errors; we try again later
            _LOGGER.debug("Button %s of device %s is not ready", press, device_id, exc_info=True)
            return None

    @callback
    def _retry(self, _now: Any) -> None:
        self._unsub_retry = None
        self._start()
