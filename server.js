// AURA server: handles Spotify login and serves the AURA web app from one address.
// Based on https://github.com/JL978/spotify-clone-server (MIT, see LICENSE-server).
if (process.env.NODE_ENV !== "production") {
	try { require("dotenv").config(); } catch (e) {}
}

const path = require("path");
const qs = require("querystring");
const axios = require("axios");
const cookieParser = require("cookie-parser");
const express = require("express");

const client_id = process.env.CLIENT_ID;
const client_secret = process.env.CLIENT_SECRET;
const PORT = process.env.PORT || 4000;

// Public address of the app. Render sets RENDER_EXTERNAL_URL automatically.
const APP_URL = (
	process.env.APP_URL ||
	process.env.RENDER_EXTERNAL_URL ||
	`http://127.0.0.1:${PORT}`
).replace(/\/$/, "");
const redirect_uri = `${APP_URL}/api/callback`;

if (!client_id || !client_secret) {
	console.warn("WARNING: CLIENT_ID and CLIENT_SECRET are not set. Spotify features will not work.");
}

const { client_auth, authed_header } = require("./utils/client-auth");
const randString = require("./utils/random");

const app = express();
app.set("trust proxy", 1);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const stateKey = "spotify_auth_state";
const refreshKey = "refresh_key";
const secure = APP_URL.startsWith("https://");
const cookieOption = { httpOnly: true, sameSite: "lax", secure };

const scope =
	"user-read-private user-read-playback-state streaming user-modify-playback-state playlist-modify-public user-library-modify user-top-read user-read-currently-playing playlist-read-private user-follow-read user-read-recently-played playlist-modify-private user-follow-modify user-library-read user-read-email";

const api = express.Router();

// Fetch public Spotify data with the app's own token (used when not logged in).
// Only Spotify API addresses are allowed, so the app's token is never sent elsewhere.
api.post("/", async (req, res) => {
	const endpoint = req.body && req.body.endpoint;
	if (typeof endpoint !== "string" || !endpoint.startsWith("https://api.spotify.com/")) {
		return res.status(400).send({ error: "invalid endpoint" });
	}
	try {
		const token = await client_auth(client_id, client_secret);
		const response = await axios.get(endpoint, authed_header(token));
		res.status(200).send(response.data);
	} catch (error) {
		const status = (error.response && error.response.status) || 500;
		console.log("Spotify request failed:", status, endpoint);
		res.status(status).send({ error: "request failed" });
	}
});

// Start Spotify login.
api.get("/login", (req, res) => {
	const state = randString(16);
	res.cookie(stateKey, state, cookieOption);
	res.redirect(
		"https://accounts.spotify.com/authorize?" +
			qs.stringify({
				response_type: "code",
				client_id,
				scope,
				redirect_uri,
				state,
				show_dialog: true,
			})
	);
});

// Spotify sends the user back here after login.
api.get("/callback", async (req, res) => {
	const code = req.query.code || null;
	const state = req.query.state || null;
	const storedState = req.cookies ? req.cookies[stateKey] : null;

	if (state === null || state !== storedState) {
		return res.redirect("/#" + qs.stringify({ error: "state_mismatch" }));
	}
	res.clearCookie(stateKey, cookieOption);

	try {
		const { data } = await axios.post(
			"https://accounts.spotify.com/api/token",
			qs.stringify({ code, redirect_uri, grant_type: "authorization_code" }),
			{
				headers: {
					"Content-Type": "application/x-www-form-urlencoded",
					Authorization:
						"Basic " + Buffer.from(client_id + ":" + client_secret).toString("base64"),
				},
			}
		);
		res.cookie(refreshKey, data.refresh_token, cookieOption);
		res.redirect("/#" + qs.stringify({ access_token: data.access_token }));
	} catch (error) {
		console.log("Login failed:", error.response ? error.response.data : error.message);
		res.redirect("/#" + qs.stringify({ error: "invalid_token" }));
	}
});

// Get a fresh access token using the refresh token cookie.
api.get("/refresh_token", async (req, res) => {
	const refresh_key = req.cookies[refreshKey];
	if (!refresh_key) return res.status(400).send({ error: "not logged in" });
	try {
		const { data } = await axios.post(
			"https://accounts.spotify.com/api/token",
			qs.stringify({ grant_type: "refresh_token", refresh_token: refresh_key }),
			{
				headers: {
					"Content-Type": "application/x-www-form-urlencoded",
					Authorization:
						"Basic " + Buffer.from(client_id + ":" + client_secret).toString("base64"),
				},
			}
		);
		if (data.refresh_token) res.cookie(refreshKey, data.refresh_token, cookieOption);
		res.send({ access_token: data.access_token });
	} catch (error) {
		res.status(400).send({ error: "refresh failed" });
	}
});

// Lightweight check used by the keep-awake job
api.get("/health", (req, res) => res.status(200).send({ ok: true }));

api.get("/logout", (req, res) => {
	res.clearCookie(refreshKey, cookieOption);
	res.status(200).send("logged out");
});

app.use("/api", api);

// Serve the built AURA web app, and send every other page to index.html (client-side routing).
const buildDir = path.join(__dirname, "client", "build");
app.use(express.static(buildDir));
app.get("*", (req, res) => res.sendFile(path.join(buildDir, "index.html")));

app.listen(PORT, () => {
	console.log(`AURA running at ${APP_URL}`);
	console.log(`Spotify Redirect URI to register: ${redirect_uri}`);
});
