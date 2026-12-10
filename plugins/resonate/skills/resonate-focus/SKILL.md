---
name: resonate-focus
description: Use when the user asks for music to work, code or study to, mentions focus or deep work and wants music, or asks about, extends or ends a Resonate focus session.
---

# Focus sessions on Resonate

A focus session is a set of public Resonate tracks for a length of time, played
on the user's own open Resonate. The `resonate` connector has three tools for
it, all under the "Play on your devices" permission: `focus_start`,
`focus_status` and `focus_end`.

## Offer, never start on your own

- Start a session only when the user asked for one in this conversation, or
  said yes when you offered. A long task is a reason to offer, never to start.
- Offer at most once per conversation, in one short line, for example: "Want a
  50-minute focus set on Resonate while this runs?" If the user says no or
  ignores it, do not offer again.

## Start one

1. Agree on the choices in the user's words: length in minutes (10 to 180),
   energy (low, medium or high, or any), and whether vocals are fine. If they
   named a track it should sound like, pass its id as `seedTrackId`
   (`catalog_search` finds it).
2. Call `focus_start` once with those choices.
3. Tell the user to choose Play in the prompt on their Resonate. Nothing plays
   until they do. Mention one or two picks with the reason the tool gave.
4. If the tool answers `NO_ACTIVE_DEVICE`, ask the user to open Resonate on the
   device they want to listen on, then try once more. If it answers
   `RESOURCE_UNAVAILABLE`, suggest another energy or allowing vocals.

## During and after

- `focus_status` says whether the user confirmed, the minutes left and the
  artists in the set. Call it when the user asks, not on a schedule.
- When the user is done, or asks to stop, call `focus_end`. Name the artists in
  the set and offer to follow one (`artist_follow`) or to save the set:
  `focus_end` with `playlistName` saves it as a private playlist, which needs
  the "Edit your library" permission as well. Ask before saving.
- The user can also press Stop on the banner above their Resonate player.

## Rules

- The set holds only public tracks whose artists allow focus sessions; do not
  add other music to it or describe generated music as part of it.
- Never say a track was picked because of promotion or payment. Use the
  reasons the tool returns.
- Ending a session does not stop music the user started themselves.
