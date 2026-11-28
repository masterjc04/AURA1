# AURA

A music web player built on the Spotify Web API. The web app and its login server run together as **one** service at one address.

Based on [spotify-clone-client](https://github.com/JL978/spotify-clone-client) and [spotify-clone-server](https://github.com/JL978/spotify-clone-server) by JL978 (MIT licensed, see `client/LICENSE` and `LICENSE-server`).

## Deploy from your phone (free, ~10 minutes)

You need free accounts on **GitHub**, **Render** (render.com — sign in with GitHub) and **Spotify for Developers** (developer.spotify.com).

1. **Put this folder on GitHub** as a repository (e.g. `AURA`).
2. **Spotify keys:** go to developer.spotify.com → Dashboard → *Create app*.
   - Name: `AURA`, any description.
   - Redirect URI: `https://example.com` for now (you'll fix it in step 4).
   - Tick **Web API** and **Web Playback SDK**, save.
   - Open the app's *Settings* and copy the **Client ID** and **Client secret**.
3. **Render:** dashboard.render.com → *New* → *Blueprint* → pick your AURA repo.
   Render reads `render.yaml` and asks for `CLIENT_ID` and `CLIENT_SECRET` — paste the two values. Click *Deploy*. The first build takes a few minutes.
4. **Finish the Spotify setup:** when the deploy is done, Render shows your address, like `https://aura-xxxx.onrender.com`.
   Back in the Spotify app's *Settings* → *Edit*, replace the Redirect URI with
   `https://aura-xxxx.onrender.com/api/callback` (your own address + `/api/callback`) and save.
   While the Spotify app is in development mode, add your own Spotify email under *User Management* (up to 25 people can be added).
5. Open your Render address on your phone and tap **Log In**. Tip: in the browser menu choose *Add to Home Screen* to use it like an app.

Notes:
- Render's free plan sleeps after ~15 minutes of no use; the first visit afterwards takes about a minute to wake up.
- Playing full songs in the browser needs **Spotify Premium**. Music playback works on desktop browsers; mobile browsers don't support Spotify's web player, but AURA can still act as a remote for the Spotify app on your phone (open the Spotify app, then pick it under *Connect to a device*).
- Since November 2024 Spotify blocks some endpoints (featured playlists, categories, recommendations) for new apps, so some Browse sections may be empty.

## Run on a computer

Requires Node.js 20.

```sh
npm install
npm run build
CLIENT_ID=your_id CLIENT_SECRET=your_secret npm start
```

Open http://127.0.0.1:4000 and register `http://127.0.0.1:4000/api/callback` as a Redirect URI in your Spotify app (Spotify does not accept `localhost`).
