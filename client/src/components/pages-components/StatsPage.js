import React, { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

import Loading from '../featured-components/Loading'
import { TokenContext, LoginContext, MessageContext, PlayContext, UserContext, LibraryContext } from '../../utilities/context'
import { spotifyGet, imageOf } from '../../utilities/spotify'
import putWithToken from '../../utilities/putWithToken'

const API = 'https://api.spotify.com/v1'
const RANGES = [
    { id: 'short_term', label: '4 weeks', long: 'the last 4 weeks' },
    { id: 'medium_term', label: '6 months', long: 'the last 6 months' },
    { id: 'long_term', label: 'All time', long: 'all time' },
]

const fmt = (ms) => {
    const m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000)
    return `${m}:${String(s).padStart(2, '0')}`
}

// AURA extra: your Wrapped-style stats whenever you want them
export default function StatsPage() {
    const token = useContext(TokenContext)
    const loggedIn = useContext(LoginContext)
    const setMessage = useContext(MessageContext)
    const updatePlayer = useContext(PlayContext)
    const user = useContext(UserContext) || {}
    const { refreshPlaylist } = useContext(LibraryContext)
    const [range, setRange] = useState(RANGES[0])
    const [data, setData] = useState(null)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (!loggedIn || !token) return
        let active = true
        setData(null)
        Promise.all([
            spotifyGet(`${API}/me/top/tracks?limit=50&time_range=${range.id}`, token),
            spotifyGet(`${API}/me/top/artists?limit=20&time_range=${range.id}`, token),
        ]).then(([tracks, artists]) => {
            if (!active) return
            setData({ tracks: (tracks && tracks.items) || [], artists: (artists && artists.items) || [] })
        })
        return () => { active = false }
    }, [range, token, loggedIn])

    const play = (uris, offset) => {
        const source = axios.CancelToken.source()
        const body = offset != null ? { uris, offset: { position: offset } } : { uris }
        putWithToken(`${API}/me/player/play`, token, source, body)()
            .then(res => { if (res.status === 204) setTimeout(() => updatePlayer(), 500) })
            .catch(() => {})
    }

    const saveAsPlaylist = async () => {
        if (!data || !data.tracks.length || saving) return
        setSaving(true)
        try {
            const headers = { Authorization: 'Bearer ' + token }
            const month = new Date().toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
            const pl = await axios.post(`${API}/me/playlists`, {
                name: `My top songs · ${range.label} · ${month}`,
                public: false,
                description: `Your most played songs over ${range.long}, made with AURA`,
            }, { headers })
            await axios.post(`${API}/playlists/${pl.data.id}/items`, { uris: data.tracks.map(t => t.uri) }, { headers })
            setMessage('Saved to your Library')
            setTimeout(() => refreshPlaylist(), 800)
        } catch (e) {
            setMessage("Couldn't save the playlist. Try again.")
        }
        setSaving(false)
    }

    if (!loggedIn) return <div className="page-content statsPage"><p className="homeHint">Log in to see your stats.</p></div>

    const tracks = data ? data.tracks : []
    const artists = data ? data.artists : []
    const totalMs = tracks.reduce((sum, t) => sum + (t.duration_ms || 0), 0)
    const topArtist = artists[0]

    return (
        <div className="page-content statsPage">
            <div className="statsHero">
                <div className="statsKicker">{user.display_name ? `${user.display_name}'s` : 'Your'} AURA</div>
                <h1 className="statsTitle">Your stats</h1>
                <p className="statsSub">No need to wait for the end of the year.</p>
                <div className="chips statsRanges">
                    {RANGES.map(r => (
                        <button key={r.id} className={`chip no-outline ${r.id === range.id ? 'active' : ''}`} onClick={() => setRange(r)}>{r.label}</button>
                    ))}
                </div>
            </div>

            {!data ? <Loading /> : tracks.length === 0 && artists.length === 0 ? (
                <p className="homeHint">Not enough listening yet for {range.long}. Play some music and check back.</p>
            ) : (
                <>
                    {topArtist && (
                        <Link to={`/artist/${topArtist.id}`} className="statsTopArtist">
                            <div className="statsTopImg">{imageOf(topArtist) && <img src={imageOf(topArtist)} alt="" />}</div>
                            <div>
                                <div className="statsLabel">Your #1 artist</div>
                                <div className="statsBig">{topArtist.name}</div>
                            </div>
                        </Link>
                    )}

                    <div className="statsActions">
                        <button className="statsBtn primary no-outline" onClick={() => play(tracks.map(t => t.uri))} disabled={!tracks.length}>▶ Play top songs</button>
                        <button className="statsBtn no-outline" onClick={saveAsPlaylist} disabled={!tracks.length || saving}>{saving ? 'Saving…' : '＋ Save as playlist'}</button>
                    </div>

                    {artists.length > 0 && <>
                        <h2 className="mSection">Top artists</h2>
                        <div className="hScroll statsArtists">
                            {artists.map((a, i) => (
                                <Link key={a.id} to={`/artist/${a.id}`} className="statsArtist">
                                    <div className="statsArtistImg">{imageOf(a) && <img src={imageOf(a)} alt="" loading="lazy" />}<span className="statsRank">{i + 1}</span></div>
                                    <div className="statsArtistName">{a.name}</div>
                                </Link>
                            ))}
                        </div>
                    </>}

                    {tracks.length > 0 && <>
                        <h2 className="mSection">Top songs <small className="statsMeta">{tracks.length} songs · {Math.round(totalMs / 60000)} min</small></h2>
                        <ol className="statsTracks">
                            {tracks.map((t, i) => (
                                <li key={t.id + i}>
                                    <button className="statsTrack no-outline" onClick={() => play(tracks.map(x => x.uri), i)}>
                                        <span className="statsNum">{i + 1}</span>
                                        <span className="statsCover">{imageOf(t) && <img src={imageOf(t)} alt="" loading="lazy" />}</span>
                                        <span className="statsText">
                                            <span className="statsName">{t.name}</span>
                                            <span className="statsArtistsLine">{(t.artists || []).map(a => a.name).join(', ')}</span>
                                        </span>
                                        <span className="statsDur">{fmt(t.duration_ms || 0)}</span>
                                    </button>
                                </li>
                            ))}
                        </ol>
                    </>}
                </>
            )}
        </div>
    )
}
