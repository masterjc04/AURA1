import axios from 'axios'

// Helpers for saving things to the user's Spotify library.
// Each call tries Spotify's classic endpoint first and falls back to the newer
// URI-based library endpoint, so it keeps working if Spotify retires one of them.

const API = 'https://api.spotify.com/v1'
const LEGACY_PATH = { track: 'tracks', album: 'albums' }
const auth = (token) => ({ Authorization: 'Bearer ' + token })
const statusOf = (err) => (err && err.response ? err.response.status : 0)

export async function isSaved(type, id, token) {
    if (!id || !token) return false
    if (!LEGACY_PATH[type]) {
        try {
            const res = await axios.get(`${API}/me/library/contains?uris=spotify:${type}:${id}`, { headers: auth(token) })
            return !!res.data[0]
        } catch (e) { return false }
    }
    try {
        const res = await axios.get(`${API}/me/${LEGACY_PATH[type]}/contains?ids=${id}`, { headers: auth(token) })
        return !!res.data[0]
    } catch (err) {
        if (statusOf(err) === 401) return false
        try {
            const res = await axios.get(`${API}/me/library/contains?uris=spotify:${type}:${id}`, { headers: auth(token) })
            return !!res.data[0]
        } catch (e) {
            return false
        }
    }
}

export async function setSaved(type, id, token, save) {
    const method = save ? 'put' : 'delete'
    if (!LEGACY_PATH[type]) {
        await axios({ method, url: `${API}/me/library?uris=spotify:${type}:${id}`, headers: auth(token) })
        return
    }
    try {
        await axios({ method, url: `${API}/me/${LEGACY_PATH[type]}?ids=${id}`, headers: auth(token) })
    } catch (err) {
        if (statusOf(err) === 401) throw err
        await axios({ method, url: `${API}/me/library?uris=spotify:${type}:${id}`, headers: auth(token) })
    }
}

export async function createPlaylist(token, userId, name, collaborative = false) {
    const body = { name, public: false, collaborative, description: 'Made with AURA' }
    try {
        const res = await axios.post(`${API}/me/playlists`, body, { headers: auth(token) })
        return res.data
    } catch (err) {
        if (statusOf(err) === 401 || !userId) throw err
        const res = await axios.post(`${API}/users/${userId}/playlists`, body, { headers: auth(token) })
        return res.data
    }
}

// Share the current page as a Spotify link (or copy it if sharing isn't available).
export function shareCurrentPage(setMessage) {
    const url = 'https://open.spotify.com' + window.location.pathname
    if (navigator.share) {
        navigator.share({ title: document.title, url }).catch(() => {})
    } else if (navigator.clipboard) {
        navigator.clipboard.writeText(url)
            .then(() => setMessage('Link copied'))
            .catch(() => window.open(url, '_blank'))
    } else {
        window.open(url, '_blank')
    }
}
