"""The Home Assistant cards on the wall board: a card's config as text, and who may change it.

A tile keeps the config as JSON text (engine.py checks it). People write and copy card code as YAML,
so the board editor has it turned from one into the other here.
"""

from __future__ import annotations

import json
import re
from typing import Any

import yaml

from . import engine
from .errors import BoopliError


class _Loader(yaml.SafeLoader):
    """yaml.SafeLoader that reads 1e3 as a number, as JSON and Home Assistant's own card editor do."""


class _Dumper(yaml.SafeDumper):
    """yaml.SafeDumper that puts quotes around the text "1e3", so it is read back as text."""


for _yaml in (_Loader, _Dumper):
    _yaml.add_implicit_resolver(
        "tag:yaml.org,2002:float",
        re.compile(r"^[-+]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)[eE][-+]?[0-9]+$"),
        list("-+.0123456789"),
    )


def _full_size(node: yaml.Node, sizes: dict[int, int | None]) -> int:
    """How big a piece of YAML is once every alias (*name) in it is written out. An alias costs a few
    characters but can stand for a lot, also for other aliases, so this is counted before it is built."""
    known = sizes.get(id(node), 0)
    if known is None:
        raise ValueError("an alias that contains itself")
    if known:
        return known
    sizes[id(node)] = None  # being counted
    size = 1
    if isinstance(node, yaml.ScalarNode):
        size += len(node.value)
    elif isinstance(node, yaml.MappingNode):
        size += sum(_full_size(key, sizes) + _full_size(value, sizes) for key, value in node.value)
    else:
        size += sum(_full_size(item, sizes) for item in node.value)
    sizes[id(node)] = size
    return size


def _load(code: str) -> Any:
    """yaml.safe_load, but code that would grow far beyond what a tile can keep is refused first."""
    loader = _Loader(code)
    try:
        node = loader.get_single_node()
        if node is None:
            return None
        if _full_size(node, {}) > engine.TILE_CARD_MAX * 2:
            raise BoopliError("This card code is too long.")
        return loader.construct_document(node)
    finally:
        loader.dispose()


def config_from_code(code: str) -> str:
    """The JSON text to keep for card code a person typed or pasted (YAML, or JSON, which is YAML too).
    Only plain values: tags such as !secret and !include are refused."""
    if len(code) > engine.TILE_CARD_MAX * 2:  # YAML can be longer than the JSON it becomes
        raise BoopliError("This card code is too long.")
    try:
        config = _load(code)
        text = json.dumps(config, ensure_ascii=False, allow_nan=False, default=str)
    except (yaml.YAMLError, ValueError, TypeError, RecursionError) as err:
        raise BoopliError("This is not valid card code. Check the spaces at the start of each line.") from err
    if not engine.is_card_config(text):
        raise BoopliError("Add a line like “type: tile” to set the card type.")
    if len(text) > engine.TILE_CARD_MAX:
        raise BoopliError("This card code is too long.")
    return text


def code_from_config(config: str) -> str:
    """The card code (YAML) to show for a kept config."""
    if not engine.is_card_config(config):
        return ""
    return yaml.dump(json.loads(config), Dumper=_Dumper, sort_keys=False, allow_unicode=True)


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
