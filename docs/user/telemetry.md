# Telemetry and network requests

T3 Code sends no telemetry, product analytics, or crash reports, and it creates no install or device IDs. It never checks for a newer version of itself or of your agent CLIs, and it has no account to sign in to. Diagnostics stay on your machine: the local trace file, **Settings → Maintenance → Diagnostics**, and `t3 trace`.

This page covers T3 Code built from this source. T3's official builds follow [T3's privacy policy](https://t3.codes/privacy-policy) instead. Those are the release downloads and package-manager installs, the App Store and Google Play apps, `app.t3.codes`, and the server that [desktop SSH setup](./remote-access.md#desktop-managed-ssh) installs.

## Requests T3 Code still makes

Each of these happens only when you use the feature it belongs to:

- **Coding agents**: Agent CLIs and SDKs send your prompts and code to their own vendors (Anthropic, OpenAI, Google, and so on) under the vendor's terms. T3 Code launches Claude Code with `DISABLE_TELEMETRY=1` and `DISABLE_ERROR_REPORTING=1`, and Codex with `-c analytics.enabled=false`, unless you set them yourself. Other agents follow their own settings. Codex's `/feedback` command uploads your report to OpenAI when you run it.
- **Installs you start**: Setting up an agent runs its vendor's installer or downloads the vendor's release, such as the Antigravity managed runtime from Google or managed Codex from OpenAI's GitHub releases. The first server browser tab or HTML render downloads headless Chromium from Google. Local voice models come from Hugging Face and their engine from GitHub. Device tools come from npm.
- **ACP Registry agents**: Adding one downloads the registry index from `cdn.agentclientprotocol.com` and then the agent. While a registry agent is set up, T3 Code refreshes the index in the background to keep that agent current ([details](./providers-acp.md#installation-and-updates)).
- **Desktop SSH setup**: Downloads the official T3 Code release of the same version from GitHub onto the SSH host ([details](./remote-access.md#desktop-managed-ssh)).
- **Usage cost estimates**: **Usage** downloads LiteLLM's public model price table from GitHub when it needs prices, usually once a day.
- **Grok Build limits**: Once you allow [usage access](./usage.md#understand-your-usage) for a Grok Build instance, T3 Code reads its monthly quota from Cursor's API with that instance's sign-in. Other limits that read an agent's sign-in wait for the same permission.
- **Services you set up**: Source control hosts and issue trackers, text generators, voice providers, usage hubs and HTTP quota sources, MCP servers, 1Password, Expo for devices, your own OpenTelemetry receiver, linked environments, and webhooks that outside agents subscribe to.
- **Content you view**: Rendered Markdown loads remote images from the host its author names. Pull request lists show author avatars from the source control host, and Codex connector and ACP Registry agent icons load from their vendors. Searching for a VS Code theme to import queries Open VSX.

## Export diagnostics to your own OpenTelemetry receiver

Open **Settings → Maintenance → Diagnostics** (per environment) and enter OTLP HTTP endpoints (e.g. `http://localhost:4318/v1/traces`), save, and restart the server. Use **Test** to verify connectivity.

`T3CODE_OTLP_*_URL` and standard `OTEL_EXPORTER_OTLP_*` env vars override saved settings (use `T3CODE_OTLP_HEADERS` / `T3CODE_OTLP_PROTOCOL=http/protobuf` or the standard `OTEL_EXPORTER_OTLP_*` equivalents for auth and protobuf). Saved endpoints are sent without headers (neither `T3CODE_OTLP_HEADERS` nor `OTEL_EXPORTER_OTLP_*HEADERS`). For a collector that needs auth headers, set its endpoint with `T3CODE_OTLP_*_URL` plus `T3CODE_OTLP_HEADERS`, or with `OTEL_EXPORTER_OTLP_ENDPOINT` / `OTEL_EXPORTER_OTLP_<SIGNAL>_ENDPOINT` plus the matching `OTEL_EXPORTER_OTLP_[<SIGNAL>_]HEADERS`.

Standard `OTEL_EXPORTER_OTLP_*` variables are honored too, so a shell that sets them for another tool also sends T3 Code's diagnostics to that receiver.
