# Product usage data and diagnostics

This build of T3 Code collects no product usage data. The server, desktop, web, and mobile apps send no analytics events, crash reports, connection traces, or agent feedback reports to T3 or anyone else, and they create no install or device IDs to identify you.

Diagnostics stay on your machine (the local trace file and **Settings → Diagnostics**) unless you export them to a receiver you run yourself, as described below. `T3CODE_TELEMETRY_ENABLED`, `DO_NOT_TRACK`, and the managed policy `telemetry` key are still accepted, but there is nothing left for them to turn off.

## Features that still use the network

These send data only because you use the feature:

- **T3 Connect** routes remote connections through the T3 Connect relay.
- **Publish agent activity** (**Settings → Sharing & access**) sends project and thread titles, model names, and turn status to the relay for [mobile notifications and live activities](./mobile-notifications.md). Turn it off on the host if you don't want it.
- Codex's `/feedback` command sends your report to OpenAI when you run it.
- The mobile app checks Expo's update service for app updates on launch.

## Export diagnostics to your own OpenTelemetry receiver

Open **Settings → Maintenance → Diagnostics** (per environment) and enter OTLP HTTP endpoints (e.g. `http://localhost:4318/v1/traces`), save, and restart the server. Use **Test** to verify connectivity.

`T3CODE_OTLP_*_URL` and standard `OTEL_EXPORTER_OTLP_*` env vars override saved settings (use `T3CODE_OTLP_HEADERS` / `T3CODE_OTLP_PROTOCOL=http/protobuf` or the standard `OTEL_EXPORTER_OTLP_*` equivalents for auth and protobuf). Saved endpoints are sent without headers (neither `T3CODE_OTLP_HEADERS` nor `OTEL_EXPORTER_OTLP_*HEADERS`). For a collector that needs auth headers, set its endpoint with `T3CODE_OTLP_*_URL` plus `T3CODE_OTLP_HEADERS`, or with `OTEL_EXPORTER_OTLP_ENDPOINT` / `OTEL_EXPORTER_OTLP_<SIGNAL>_ENDPOINT` plus the matching `OTEL_EXPORTER_OTLP_[<SIGNAL>_]HEADERS`.

Standard `OTEL_EXPORTER_OTLP_*` variables are honored too, so a shell that sets them for another tool also sends T3 Code's diagnostics to that receiver.
