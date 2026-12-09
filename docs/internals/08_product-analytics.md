# Product analytics

This fork removes all product analytics and remote diagnostics. Nothing may send usage events,
install or device identifiers, crash reports, connection traces, or agent feedback off the machine.

The removal cuts the senders and leaves their call sites, so upstream syncs stay small:

- [`AnalyticsService`](../../apps/server/src/telemetry/AnalyticsService.ts) is a no-op layer. The
  upstream code that calls `record` still compiles and does nothing. When a sync brings back a
  sender, an ingest host, an API key, or install-id creation, drop it again.
- Relay trace export goes through [`layer` in relayTracing.ts](../../packages/shared/src/relayTracing.ts),
  which never builds an exporter. Every client (server, CLI, web, desktop, mobile) uses it.
- Clients send no `clientOwner`/`clientDevice` connection params, and the mobile app ships without
  `expo-observe`.
- Agent feedback has no MCP tool, CLI, setting, or card. Its contracts (the `feedback_request` turn
  item, the `agentFeedback` setting, the answer RPC) stay because stored threads and settings files
  still contain them, and the server decodes stored turn items strictly.

Local diagnostics (trace files, Settings → Diagnostics, resource telemetry) and OTLP export to a
receiver the user configures are not analytics and stay.
