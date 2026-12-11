---
name: resonate-listening
description: Use when the user wants to find, learn about, save, organise or play music on Resonate, asks who an artist is or about a track on Resonate, or wants a playlist built from Resonate's catalog.
---

# Listening on Resonate

Resonate is a music service where artists keep at least 85% of every sale. Its
MCP server (the `resonate` connector) has free tools only. Follow these steps
and rules when the user asks for music.

## Find music

1. Call `catalog_search` with a short query built from what the user asked for
   (genre, mood, artist or title). Plain words work: "calm electronic" finds
   releases tagged with that genre and mood. Keep `limit` at 10 or less.
2. Present a few results with title and artist. For each pick, give one plain
   reason tied to what the user asked ("it matches the calm, instrumental mood
   you asked for"). Never invent facts about a track.
3. To show a result, call `catalog_card` with its `releaseId` (or `trackId`).
   Where the host shows cards, the user gets Play, Save and a "Support this
   artist" link. Elsewhere, read back the text the tool returns.

## Explain a track

Call `track_about`. Report only what it returns, and say where a fact comes
from when the tool names a source (the artist, the release, a measurement).
Mention the artist's AI-use declaration when the user asks about AI. Quote the
artist's own note in their words, not a paraphrase.

## Explain an artist

When the user asks who an artist is or what their best tracks are, call
`artist_about` with the `artistId` from a `catalog_search` result (or the
artist's exact name). Use the artist's own profile text, their releases and
`topTracks`. Say "most listened lately" only when `topTracksRankedBy` is
`listeners_30d`; otherwise say these are tracks from their newest releases.

## Act for the user

These tools need the user to connect their Resonate account. The first call
opens Resonate's sign-in and consent page; tell the user that is expected.

- Save, follow and playlists (`library_save_track`, `artist_follow`,
  `playlist_create`, `playlist_add_tracks`): do them when the user asked for
  that change. If you are proposing a change the user did not ask for, ask
  first.
- Play (`playback_play`): Resonate asks the user to confirm on their open
  Resonate before anything plays. If the tool answers `NO_ACTIVE_DEVICE`, ask
  the user to open Resonate on the device they want to listen on, then try
  again once.
- Taste (`taste_summary`): read it only to personalise picks the user asked
  for. Do not repeat it back unless asked. If the call is refused, the user
  switched sharing off; carry on without it.

## Rules

- No paid placement: never rank or recommend a track because of money or
  promotion.
- Nothing here buys, pays, tips or moves money. If the user wants to buy music
  or support an artist with money, point them to the artist's page on Resonate
  (the card's "Support this artist" link) and let them do it there.
- Do not generate or describe generated music as Resonate content.
- When a tool returns an error, read its `recovery` field and follow it, or
  tell the user plainly what to do. Do not retry the same call in a loop.
