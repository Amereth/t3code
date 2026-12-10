# Server restarts

## Launcher ownership

A [stable launcher](../../apps/server/src/serviceLauncher.ts) owns the runtime selected by systemd,
launchd, or Task Scheduler and is the only runtime writer of durable service state. Server children
never rewrite their service definition.

T3 Code never checks for or installs a newer version of itself; a version changes only when the user
reinstalls. Installations use exact versions and stage/preflight before publishing an immutable
runtime so restarts never depend on npm cache eviction or a moving tag.

## Recovering interrupted threads

- On startup, retire effects tied to the lost process before admitting new work.
- Persist restart-continuation intent in the durable outbox and wait for activation before running
  it so slow providers never delay readiness.
- Cap consecutive crash recoveries per unfinished turn so a crashing turn cannot loop forever.
- Never auto-continue a turn that is archived, settled, snoozed, user-stopped, or waiting on a
  blocking user action (approval, question, or secret).
