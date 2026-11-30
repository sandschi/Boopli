"""The docs must not drift away from the panel: the routine instructions are written out in the
Ask Claude page of every language, and they have to be exactly what the panel gives to copy."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs-site" / "src" / "content" / "docs"
PAGES = [DOCS / "ask-claude.md"] + [DOCS / lang / "ask-claude.md" for lang in ("de", "nl", "fr", "es")]


def _routine_prompt() -> str:
    en = json.loads((ROOT / "frontend" / "src" / "i18n" / "en.json").read_text(encoding="utf-8"))
    return en["claude"]["you_are_the_answering_side_of"]


@pytest.mark.parametrize("page", PAGES, ids=lambda p: p.parent.name if p.parent.name != "docs" else "en")
def test_the_ask_claude_page_has_the_routine_instructions_as_the_panel_gives_them(page: Path) -> None:
    assert _routine_prompt() in page.read_text(encoding="utf-8")
