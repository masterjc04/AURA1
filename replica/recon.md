# Recon: Spotify mobile (Android) → AURA

Scope (agreed 2026-11-29): AURA keeps playing music through the Spotify Web API with the
user's own account. Spotify's Developer Policy (III.11) bars apps that mimic or replace a core
Spotify experience; they must add independent value. So AURA keeps its existing player/browse
shell and the work goes into (a) repairing what Spotify's Feb 2026 API changes broke and
(b) features Spotify's own app does not offer. For: the user's personal use (dev mode, ≤5 users).

## Sources
| source | url | used for |
| --- | --- | --- |
| Developer Policy | https://developer.spotify.com/policy/ | the "independent value" rule, no selling a streaming app |
| Feb 2026 changelog | https://developer.spotify.com/documentation/web-api/references/changes/february-2026 | which endpoints still work |
| Support: in-app features | https://support.spotify.com/us/category/app-help/ | feature list |
| Community ideas (mobile) | https://community.spotify.com/t5/Live-Ideas/idb-p/ideas_live/label-name/mobile | what users ask for |
| App Store listing | https://apps.apple.com/app/id324684580 | screens, reviews (sorting complaints) |

## Screens (AURA routes)
S01 Home (/) · S02 Search (/search) · S03 Library (/collection) · S04 Liked Songs (/tracks)
S05 Playlist (/playlist/:id) · S06 Album (/album/:id) · S07 Artist (/artist/:id)
S08 Genre (/genre/:id) · S09 User (/user/:id) · S10 Full player (overlay) · S11 Create sheet
S12 Stats (/stats) NEW · S13 Playlist tools (sheet on S05) NEW

## API breakage found in AURA (dev-mode endpoint removals)
| where | endpoint | status | replacement |
| --- | --- | --- | --- |
| S07 artist | /artists/{id}/top-tracks | removed | /search track:"artist:Name" |
| S07 artist | /artists/{id}/related-artists | removed (2024) | hide row |
| S07, S09 | /me/following PUT/DELETE, /contains | removed | /me/library with spotify:artist URI |
| S05 | /playlists/{id}/followers PUT/DELETE | removed | /me/library with spotify:playlist URI |
| S01 | /browse/new-releases | removed | latest albums of followed/top artists |
| S02, S08 | /browse/categories(/id/playlists) | removed | built-in genre tiles → search |
| S09 | /users/{id}, /users/{id}/playlists | removed | show only own profile |
| S11 | /users/{id}/playlists POST | removed | /me/playlists (already first) |

## Flows
F01 Play a song: Home → card → play (2 taps). F02 Like a song: player → heart (1).
F03 See my stats: Home chip → Stats → switch range (2). NEW
F04 Clean a playlist: Playlist → tools → remove duplicates → confirm (3). NEW
F05 Sort a long playlist: Playlist → sort → A–Z (2). NEW
F06 Save my top songs as a playlist: Stats → Save as playlist (2). NEW

## Out of scope (skip)
Spotify's catalogue/licences (we stream via the user's Spotify app), offline downloads,
lyrics (licensed), audio-feature mixes (endpoint gone), friends' activity (endpoints gone),
song ID by microphone (needs a paid recognition API).

## Size
S–M: one evening for repairs, one for the new features.
