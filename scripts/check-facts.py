#!/usr/bin/env python3
"""Fail when a page types a fact that docs.json holds as a variable, or uses an undefined variable.

Usage: python3 scripts/check-facts.py [page folder ...]   (default: all page folders)
A line containing {/* facts-ok */} is exempt from the typed-literal check.
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE_DIRS = ["intro", "platform", "realtime", "snippets", "api-reference"]
ALLOW_MARKER = "{/* facts-ok */}"

HAND_TYPED = {
    "idleTimeoutSeconds": [r"\b30 seconds without activity", r"idle timeout of 30\b"],
    "contextWindowTokens": [r"\b81,?920\b"],
    "previewContextWindowTokens": [r"\b129,?024\b"],
    "previewIdleTimeoutSeconds": [r"\b120 seconds without\b", r"idle timeout of 120\b"],
    "starterCreditEur": [r"(?<![\d.])5 EUR\b"],
    "onboardingCreditEur": [r"(?<![\d.])10 EUR\b"],
    "hookResponseTimeoutSeconds": [r"waits 30 seconds"],
    "hookMaxRetries": [r"\b20 (times|retries)\b"],
    "transferTimeoutMaxSeconds": [r"\b180 seconds\b", r"\b1 ?(to|-) ?180\b"],
    "defaultConcurrencyLimit": [r"\b10 sessions (at the same time|at once)"],
    "defaultSpeechModel": [r"\bopal-v2\.1\b"],
    "previewSpeechModel": [r"\bopal-v3\.0-preview\b"],
    "dashboardUrl": [r"https://app\.deepslate\.eu(?!/api)"],
    "supportEmail": [r"support@deepslate\.eu"],
    "contactEmail": [r"info@deepslate\.eu"],
    "trustUrl": [r"secfix\.com/trust"],
    "docsUrl": [r"https://docs\.deepslate\.eu"],
    "restApiBaseUrl": [r"https://app\.deepslate\.eu/api/v1"],
    "realtimeApiBaseUrl": [r"wss://app\.deepslate\.eu/api/v1"],
    "pingIntervalSeconds": [r"ping[^.]*every 10 seconds"],
    "audioBurstSeconds": [r"\b5 seconds ahead"],
    "audioOverrunDisconnectSeconds": [r"real time for 10 seconds"],
    "previewInitializeMessageMaxMib": [r"\b16 MiB\b"],
    "previewSendBufferMaxMib": [r"\b4 MiB of server messages"],
    "ringTimeMinutes": [r"about (two|2) minutes\b"],
    "speechModelReadyTimeoutSeconds": [r"ready within 30 s(econds)?\b"],
    "concurrencyNoticeDays": [r"last 7 days"],
    "transferTimeoutMinSeconds": [r"\b1 ?(to|-) ?(180|\{\{transferTimeoutMaxSeconds\}\})"],
    "hookRetryFirstDelayMinutes": [r"(delay|from|starts at) 1 minute\b"],
    "hookRetryMaxDelayHours": [r"(delay|retr|attempt)[^.]*\b24 hours\b"],
    "hookRetryWindowDays": [r"\b9(\.4)? days\b"],
    "voiceCloneUploadMaxMib": [r"\b25 MiB\b"],
    "voiceCloneUploadMinSeconds": [r"\b3 (to|and) (600|\{\{voiceCloneUploadMaxSeconds\}\}) seconds\b"],
    "voiceCloneUploadMaxSeconds": [r"\b600 seconds\b"],
    "voiceCloneSpeechMinSeconds": [r"\b10 to (15|\{\{voiceCloneSpeechMaxSeconds\}\}) seconds\b"],
    "voiceCloneSpeechMaxSeconds": [r"to 15 seconds\b"],
    "vadConfidenceThresholdStart": [r"Start with 0\.5\b", r"threshold to 0\.5\b"],
    "vadStartDurationStartSeconds": [r"Start with 0\.3 s\b", r"duration to 0\.3 seconds"],
    "vadStopDurationDefaultSeconds": [r"Default: 0\.4 s\b", r"from 0\.4 seconds"],
    "pluginTemperatureDefault": [r"^\s*- Default: 0\.3\.$"],
    "pluginVadConfidenceThreshold": [r"confidence_threshold=0\.4\b", r"confidenceThreshold: 0\.4\b"],
    "pluginVadMinVolume": [r"min_volume=0\.0\b", r"minVolume: 0\.0\b"],
    "pluginVadStartDurationMs": [r"start_duration_ms=150\b", r"startDurationMs: 150\b"],
    "pluginVadStopDurationMs": [r"stop_duration_ms=390\b", r"stopDurationMs: 390\b"],
    "pluginVadBackbufferDurationMs": [r"backbuffer_duration_ms=1000\b", r"backbufferDurationMs: 1000\b"],
    "sdkMinNodeVersion": [r"Node\.js:? (version )?18\b"],
    "sdkMinPythonVersion": [r"Python:? (version )?3\.10\b"],
    "pipecatMinPythonVersion": [r"Python:? (version )?3\.11\b"],
    "livekitAgentsMinVersion": [r"\b1\.7\.1\b"],
    "livekitAgentsNodeMinVersion": [r"\b1\.12\.1\b"],
    "livekitMinNodeVersion": [r"Node\.js:? (version )?22\b"],
    "pipecatMinVersion": [r"Pipecat 1\.13\b", r"pipecat-ai\S*>=1\.13\b"],
}

VARIABLE_USE = re.compile(r"\{\{\s*([A-Za-z0-9_]+)\s*\}\}")
LINK_TARGET = re.compile(r"\]\([^)]*\)|href=\"[^\"]*\"")
INLINE_CODE = re.compile(r"`[^`]*`")
FENCE = re.compile(r"^\s*(`{3,}|~{3,})(.*)$")


def page_lines(path):
    """Yield (line number, text, inside fenced code) for the body of a page, frontmatter skipped."""
    lines = path.read_text(encoding="utf-8").splitlines()
    start = 0
    if lines and lines[0].strip() == "---":
        closing = next((i for i in range(1, len(lines)) if lines[i].strip() == "---"), None)
        if closing is None:
            raise SystemExit(f"{path}: frontmatter is not closed")
        start = closing + 1

    opener = None
    for index in range(start, len(lines)):
        text = lines[index]
        fence = FENCE.match(text)
        if fence and opener is None:
            opener = fence[1]
            continue
        if fence and fence[1].startswith(opener) and not fence[2].strip():
            opener = None
            continue
        yield index + 1, text, opener is not None


def main():
    variables = json.loads((ROOT / "docs.json").read_text(encoding="utf-8"))["variables"]
    unknown = sorted(set(HAND_TYPED) - set(variables))
    if unknown:
        raise SystemExit(f"check-facts table names variables missing from docs.json: {', '.join(unknown)}")
    patterns = [(name, re.compile(regex)) for name, regexes in HAND_TYPED.items() for regex in regexes]

    findings = []
    page_dirs = sys.argv[1:] or PAGE_DIRS
    pages = sorted(p for d in page_dirs for p in (ROOT / d).rglob("*.mdx"))
    for page in pages:
        relative = page.relative_to(ROOT)
        for number, text, in_fence in page_lines(page):
            if ALLOW_MARKER not in text:
                checked = LINK_TARGET.sub("", text)
                for name, pattern in patterns:
                    if pattern.search(checked):
                        findings.append((relative, number, f"typed value of {{{{{name}}}}}", text.strip()))

            if not in_fence:
                for name in VARIABLE_USE.findall(INLINE_CODE.sub("", text)):
                    if name not in variables:
                        findings.append((relative, number, f"undefined variable {{{{{name}}}}}", text.strip()))

    for relative, number, problem, text in findings:
        print(f"{relative}:{number}: {problem}: {text}")
    print(f"check-facts: {len(findings)} finding(s) in {len(pages)} pages, {len(variables)} variables")
    return 1 if findings else 0


if __name__ == "__main__":
    sys.exit(main())
