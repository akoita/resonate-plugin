# Resonate focus hooks (optional, Claude Code only)

When your Claude Code session ends, this plugin ends the Resonate focus
session you have running, so the set does not keep going after you stop
working. That is all it does.

## What it never does

- It never starts music or a focus session. Only you start one, by asking
  Claude or saying yes when it offers (the `resonate-focus` skill).
- It does not save playlists or follow artists. Ask Claude before you finish
  if you want the set saved.

## Turn it on and off

It is a separate plugin and stays off until you turn it on. It needs the
`resonate` plugin, connected to your Resonate account with the "Play on your
devices" permission.

```
/plugin install resonate-focus-hooks@resonate
claude plugin enable resonate-focus-hooks@resonate
```

Turn it off with `claude plugin disable resonate-focus-hooks@resonate`, or
from the Installed tab of `/plugin`.

## How it works

One `SessionEnd` hook calls the connector's `focus_end` tool with no input.
If you have no session running, or the call fails, nothing else happens and
Claude Code exits as usual. It ends your latest focus session on Resonate,
even one another assistant started.

It is not part of the Resonate listing in assistant directories, which do not
accept plugins with hooks.
