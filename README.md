# @zerodegress/dsh-cua-linux

Linux Computer Use for DeepSeek Harness, aligned with the official `@deepseek-ai/dsh-cua-macos` provider and backed by the [computer-use-linux](https://github.com/agent-sh/computer-use-linux) runtime. It registers the shared `cua` and `cua_run_code` tools with per-application consent, accessibility observations, screenshots, and desktop input.

## Requirements

- Linux with [computer-use-linux](https://github.com/agent-sh/computer-use-linux) installed and its executable on `PATH`, or set `DSH_COMPUTER_USE_LINUX_BIN` or the `cua-linux` row's `helperPath` to its absolute path. Download a binary from the [releases page](https://github.com/agent-sh/computer-use-linux/releases) or run `npm install -g @avifen/computer-use-linux`.
- A desktop that the installed `computer-use-linux` supports for the operations you need. Window screenshots and coordinate input need compositor window geometry; without it, `computer-use-linux` returns an error instead of guessing coordinates.

## Usage

Install this directory as a DSH plugin in **Plugins → Add plugin**, or run `dsh plugin --profile <name> add /path/to/dsh-cua-linux`. Start a new session and use `cua_run_code` (or `cua` on the `ptc` preset).

The `cua-linux` row accepts the shared CUA options, including `helperPath`, `agentPreset`, `blockSystemInput`, `requireSystemInputApproval`, `maxElements`, `maxDepth`, and the operation timeouts.

## Limitations

`mouseMove`, `toggleMouse`, `paste`, `selectText`, and `sendKeyEvent` are not exposed. Click modifiers and `holdMs` are unsupported, drags are left-button only and need a compositor that reports window position, accessibility actions take no arguments, and window screenshots may raise the target window. The shared Computer Use permission page is not mounted, so manage the system-input policy with the row's configuration. Currently unsupported compositor geometry is reported as a tool error.
