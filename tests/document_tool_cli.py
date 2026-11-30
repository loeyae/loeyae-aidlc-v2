"""Resolve explicit document-tool selections for the production integration tests."""

from __future__ import annotations

import os


def document_tool_args(arguments: tuple[str, ...]) -> list[str]:
    if not arguments or "--help" in arguments:
        return []
    if arguments[0] == "export":
        revision = os.environ.get("AIDLC_TEST_EXPORT_REVISION")
        tool = "document.render"
    elif arguments[0] == "docx" and arguments[1:2] in (("inspect",), ("beautify",)):
        revision = os.environ.get("AIDLC_TEST_DOCX_REVISION")
        tool = "document.docx-style"
    else:
        return []
    return ["--tool", tool, "--revision", revision] if revision else []
