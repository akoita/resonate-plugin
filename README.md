# Resonate plugin

One plugin for Claude (chat, Cowork, Claude Code) and Codex that connects the
Resonate MCP server and teaches the assistant to use it well. Free actions only:
it can never buy, pay or move money.

## Status

Built in public: the source is here to read, but it is not open source (see
[Licence](#licence)). This is early work:

- The plugin points at Resonate's **staging** server, the testers'
  environment, not a production service. Data there can be reset.
- It is tested in Claude Code. The **Codex** manifests follow Codex's plugin
  format but have **not been tested in Codex** yet.
- The optional focus hooks have not yet run against a live signed-in session.
- Signing in with a Claude account ("Continue with Claude") is supported by
  the server but only appears once Resonate is listed in Claude's directory.

| Path | What it is |
| --- | --- |
| `plugins/resonate/` | The plugin: Claude and Codex manifests, `.mcp.json`, skills, README, licence |
| `plugins/resonate-focus-hooks/` | Optional, Claude Code only, off by default: ends your focus session when a Claude Code session ends. Not listed in directories (they refuse hooks) |
| `.claude-plugin/marketplace.json` | Marketplace file for Claude (Codex reads it too) |
| `.agents/plugins/marketplace.json` | Marketplace file for Codex |
| `scripts/validate.mjs` | Checks both manifests, the server reference, the skills, and that hooks can only end a focus session (CI) |

## Install

- Claude Code: `/plugin install resonate --marketplace akoita/resonate-plugin`
- Claude (chat and Cowork): Customize, Plugins, Add, Add marketplace, then
  `akoita/resonate-plugin`.
- Codex: `codex plugin marketplace add akoita/resonate-plugin`.
- Optional focus hooks (Claude Code): `/plugin install resonate-focus-hooks@resonate`,
  then `claude plugin enable resonate-focus-hooks@resonate`. See its README.

The server URL in `plugins/resonate/.mcp.json` points at the Resonate
environment testers use. Change it in one place when production opens, and raise
`version` in both manifests on every release.

## Develop

```bash
node scripts/validate.mjs        # repository rules
claude plugin validate .         # Claude's own validator, when installed
claude --plugin-dir ./plugins/resonate
```

Server-side rules, tools and the directory test cases live in the Resonate app
repository (`docs/architecture/mcp_server.md`,
`docs/architecture/mcp_directory_review.md`).

## Licence

Copyright Aboubakar Koïta. All rights reserved: the code is published so people
can read it, and publication grants no licence to use, copy, modify or
redistribute it. See [`LICENSE`](LICENSE). For permission, contact the owner
through their GitHub profile.
