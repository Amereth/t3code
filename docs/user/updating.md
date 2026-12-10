# Updating T3 Code

T3 Code never checks for or installs a newer version of itself. Clients and servers can run on different machines and must share a compatible orchestration protocol, so update each machine yourself and keep them on the same version.

## Update T3 Code

| Situation                  | Action                                                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Desktop app                | Install the new build over the old one. Its bundled server updates with it.                                               |
| Installed `t3` CLI         | Re-run the [install command](./install.md#command-line) on the host, then `t3 service restart` if the service is running. |
| `npx` server               | Stop the server and relaunch with `npx t3@<version>` and your usual flags.                                                |
| Package manager (Nix, AUR) | Update via your package manager.                                                                                          |

## Continue threads after restarts

**Settings → Maintenance → Continue threads after restarts** is enabled by default. After a restart, crash, or reboot (once T3 Code starts again), supported active threads automatically resume—and threads waiting on subagents or monitors are woken and notified that background work stopped.

- Threads waiting for your approval/answer/secret—or archived, snoozed, or settled—are not auto-resumed.
- After 3 consecutive crash recoveries of an unfinished turn, the thread waits for your next message.
- Updating from V1? Read [Threads from older T3 Code versions](./thread-migration.md).

## Update providers

T3 Code doesn't check providers for newer versions. Update a provider's CLI with its own installer or package manager, then refresh **Settings → Providers**. Running chats keep using their current CLI until they end. New models arrive with T3 Code releases.

## Mobile updates

Update the mobile app via the App Store or Google Play.

## Troubleshooting

- **Version mismatch**: Update whichever side (app or server) the connection notice names.
- **macOS Alpha → Beta**: Open `/Applications/T3 Code (Beta).app` manually and re-pin it to the Dock.
- **Desktop won't start**: Install the last-working version linked from the recovery window, or **Copy details** for a bug report.
