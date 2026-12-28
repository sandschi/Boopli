"""The Home Assistant cards on the wall board: a card's config as text, and who may change it.

A tile keeps the config as JSON text (engine.py checks it). People write and copy card code as YAML,
so the board editor has it turned from one into the other here.
"""

from __future__ import annotations

import json
from typing import Any

import yaml

from . import engine
from .errors import BoopliError


def config_from_code(code: str) -> str:
    """The JSON text to keep for card code a person typed or pasted (YAML, or JSON, which is YAML too).
    Only plain values: tags such as !secret and !include are refused."""
    if len(code) > engine.TILE_CARD_MAX * 2:  # YAML can be longer than the JSON it becomes
        raise BoopliError("This card code is too long.")
    try:
        config = yaml.safe_load(code)
        text = json.dumps(config, ensure_ascii=False, allow_nan=False, default=str)
    except (yaml.YAMLError, ValueError, TypeError, RecursionError) as err:
        raise BoopliError("This is not valid card code. Check the spaces at the start of each line.") from err
    if not engine.is_card_config(text):
        raise BoopliError("Card code needs a line that says which card it is, for example “type: tile.”")
    if len(text) > engine.TILE_CARD_MAX:
        raise BoopliError("This card code is too long.")
    return text


def code_from_config(config: str) -> str:
    """The card code (YAML) to show for a kept config."""
    if not engine.is_card_config(config):
        return ""
    return yaml.safe_dump(json.loads(config), sort_keys=False, allow_unicode=True)


def _cards(settings: engine.Settings) -> dict[tuple[str, str], Any]:
    return {
        (board.id, tile.id): tile.options.get("config", "")
        for board in settings.boards
        for tile in board.tiles
        if tile.type == engine.TILE_HA_CARD
    }


def adds_or_changes_a_card(before: engine.Settings, after: engine.Settings) -> bool:
    """Whether `after` has a card that `before` does not have in the same tile. Moving, resizing and
    removing a card tile is no change of the card."""
    had = _cards(before)
    return any(had.get(place) != config for place, config in _cards(after).items())
