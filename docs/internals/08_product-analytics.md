# Telemetry and outbound requests

This fork ships no product analytics, crash reporting, remote trace export, or update checks, and no
T3 account. Nothing may send usage events, install or device identifiers, crash reports, connection
traces, or agent feedback off the machine. Local traces, Settings → Diagnostics, resource telemetry,
and OTLP export to a receiver the user configures stay; they are not analytics.

Every request the product still makes is listed in [the user page](../user/telemetry.md). A change
that adds one updates that list, and the request must follow from a feature the user turned on or
an action they took. Upstream syncs are the usual way a sender comes back (an ingest host, an API
key, install-id creation, an update or version check, a favicon or star lookup, trace propagation
headers), so review merged code for new outbound requests. The one standing refresh is the ACP
Registry index, which a configured registry agent needs to resolve and install its current version.

## SSH hosts run the upstream build

Desktop SSH setup installs the official `pingdotgg/t3code` release of the desktop's version on the
host ([cliRelease](../../packages/shared/src/cliRelease.ts)), and that build keeps upstream's
analytics. The user page says so. It is skipped only when the host already has a `t3` of that
exact version on its `PATH`. Otherwise point `T3CODE_RELEASE_BASE_URL` at release archives built
from this source, laid out like GitHub's release downloads (a `v<version>` folder with the platform
archives and `SHA256SUMS`).

## What stays for decoding

Removed features leave contracts behind on purpose, because stored data and admin files still
contain them:

- The `feedback_request` turn item, the `agentFeedback` setting, and the answer RPC stay because
  stored threads and settings files contain them, and the server decodes stored turn items
  strictly. Nothing creates feedback requests.
- The managed-policy `telemetry`, `connect`, and `updates` keys are accepted and ignored. The policy
  file is strict-decoded, so dropping them would reject an admin's whole policy, including every
  limit that still matters.

## Agent CLIs

When the server launches Claude Code it sets `DISABLE_TELEMETRY` and `DISABLE_ERROR_REPORTING`
([ClaudeHome](../../apps/server/src/provider/Drivers/ClaudeHome.ts)), and it passes Codex
`-c analytics.enabled=false` ([codexLaunchArgs](../../apps/server/src/provider/codexLaunchArgs.ts)).
The user's own values win in both. `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` is deliberately not
set because it also blocks plugin downloads and `gh`.
