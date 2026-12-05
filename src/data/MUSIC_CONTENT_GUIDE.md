# Listening Room music data

Track and collection content lives in `tracks.json`. A collection has a stable `id`, display `title`, optional `genre` descriptor, and a `tracks` array. Collections with no tracks render as selectable quiet-state cards; they never receive placeholder recordings.

Each track needs a stable `id`, `title`, `sourceType`, and source-specific information:

- `sourceType: "external"` uses `provider: "spotify"` and a creator-supplied `spotifyUrl` from `open.spotify.com`. Supported content paths are playlists, tracks, and albums. Keep the original URL; the official Spotify iFrame API loads it into the single in-room embed.
- `sourceType: "local"` uses a real `audioUrl` within the project and is played by the existing shared audio manager. Only add local audio after the file exists under `public/assets/audio/original-music/`.

`artist`, `description`, `artwork`, and `contentType` are optional when they are not supplied. Do not invent titles, artists, artwork, durations, or notes. The `genre` field describes a collection only; it is not a track claim. Spotify playback is provider-controlled and may vary by account, browser, territory, and content availability.
