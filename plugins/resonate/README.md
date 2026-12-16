# Resonate

Find, explain, save and play music on Resonate from Claude or Codex. Resonate is
a music service where artists keep at least 85% of every sale.

> Early version. It connects to Resonate's staging (testers') server, and it
> has not been tested in Codex yet.

## What it adds

- **The Resonate MCP server** (`.mcp.json`). Without signing in, the assistant
  can search the catalog, read sourced facts about a track and show a track or
  album as a card. After you connect your Resonate account and approve each
  permission, it can save tracks, follow artists, build playlists, read a short
  summary of your taste and play on your own open Resonate, where you confirm
  first.
- **The `resonate-listening` skill**, which teaches the assistant to use those
  tools well: explain why it picked a track, ask before changing your library,
  and never present Resonate as a place to buy through the chat.
- **The `resonate-focus` skill**: when you ask for music to work to, the
  assistant builds a focus session (length, energy, vocals) on your open
  Resonate. It offers at most once and never starts one without your yes.

## Install

- Claude Code: `/plugin install resonate --marketplace akoita/resonate-plugin`
- Claude (chat and Cowork): Customize, Plugins, Add, Add marketplace, then
  `akoita/resonate-plugin`, and install Resonate. Connect the Resonate
  connector from the plugin's Connectors tab.
- Codex: `codex plugin marketplace add akoita/resonate-plugin`, then install
  Resonate from the plugin list.

## Use it

Ask things like "find me calm instrumental music on Resonate", "tell me about
this track", "save it and follow the artist" or "make a playlist called Morning
and play it on my Resonate", or "50 minutes of low-energy music without vocals
while I work". The first library or playback request opens
Resonate's sign-in and consent page.

### Sign in with your Claude account

Resonate supports Claude's "Continue with Claude": when Claude offers it while
you connect Resonate, you can sign in, or create your Resonate account, with
your Claude account, and the consent page still shows what the plugin may do.
Your passkey keeps working. Claude offers this option only for connectors in
its directory, so it appears once Resonate is listed there; until then you sign
in to Resonate as usual.

## Data

The plugin sends your requests to Resonate's MCP server. Resonate does not keep
the text you type; it counts tool calls per day without their content. The
assistant can never buy, pay, sign or move money: those permissions do not
exist. You can disconnect it at any time in Resonate, Settings, Connected
assistants. The rules Resonate's agents follow are on the Rules our agents
follow page in the app.
