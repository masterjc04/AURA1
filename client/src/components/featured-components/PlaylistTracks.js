import React, { useContext, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import TrackList from './TrackList'
import { TokenContext, MessageContext } from '../../utilities/context'

const API = 'https://api.spotify.com/v1'
const SORTS = [
    { id: 'default', label: 'Custom order' },
    { id: 'title', label: 'Title' },
    { id: 'artist', label: 'Artist' },
    { id: 'album', label: 'Album' },
    { id: 'short', label: 'Shortest' },
    { id: 'long', label: 'Longest' },
]
const firstArtist = (t) => ((t.artists && t.artists[0] && t.artists[0].name) || '').toLowerCase()
const compare = {
    title: (a, b) => a.name.localeCompare(b.name),
    artist: (a, b) => firstArtist(a).localeCompare(firstArtist(b)) || a.name.localeCompare(b.name),
    album: (a, b) => ((a.album && a.album.name) || '').localeCompare((b.album && b.album.name) || ''),
    short: (a, b) => (a.duration_ms || 0) - (b.duration_ms || 0),
    long: (a, b) => (b.duration_ms || 0) - (a.duration_ms || 0),
}

async function loadAll(playlistId, token) {
    const headers = { Authorization: 'Bearer ' + token }
    let url = `${API}/playlists/${playlistId}/items?limit=100`
    const out = []
    while (url && out.length < 5000) {
        const res = await axios.get(url, { headers })
        ;(res.data.items || []).forEach(e => { const t = e && (e.track || e.item); if (t && t.uri) out.push(t) })
        url = res.data.next
    }
    return out
}

// AURA extra: find, sort and clean up any playlist (Spotify's phone app can't sort most of them)
export default function PlaylistTracks({ playlistId, tracks, lastRef, playContextTrack, isOwner, onChanged }) {
    const token = useContext(TokenContext)
    const setMessage = useContext(MessageContext)
    const [query, setQuery] = useState('')
    const [sort, setSort] = useState('default')
    const [all, setAll] = useState(null)
    const [busy, setBusy] = useState(false)
    const [confirm, setConfirm] = useState(false)

    useEffect(() => { setAll(null); setQuery(''); setSort('default'); setConfirm(false) }, [playlistId])

    const needAll = query.trim() !== '' || sort !== 'default' || isOwner
    useEffect(() => {
        if (!needAll || all || !token || !playlistId) return
        let active = true
        loadAll(playlistId, token).then(list => { if (active) setAll(list) }).catch(() => {})
        return () => { active = false }
    }, [needAll, all, token, playlistId])

    const shown = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q && sort === 'default') return null
        let list = all || tracks
        if (q) list = list.filter(t => t.name.toLowerCase().includes(q) || firstArtist(t).includes(q) ||
            (t.artists || []).some(a => a.name.toLowerCase().includes(q)) || ((t.album && t.album.name) || '').toLowerCase().includes(q))
        if (sort !== 'default') list = [...list].sort(compare[sort])
        // keys must be unique for the list
        const seen = new Set()
        return list.filter(t => { if (seen.has(t.id)) return false; seen.add(t.id); return true })
    }, [query, sort, all, tracks])

    const dupes = useMemo(() => {
        if (!all) return []
        const seen = new Map()
        const extra = []
        all.forEach((t, i) => {
            const key = t.uri
            const byName = `${t.name.toLowerCase()}|${firstArtist(t)}`
            if (seen.has(key) || seen.has(byName)) extra.push(i)
            else { seen.set(key, i); seen.set(byName, i) }
        })
        return extra
    }, [all])

    const removeDupes = async () => {
        if (!confirm) { setConfirm(true); return }
        setBusy(true)
        try {
            const headers = { Authorization: 'Bearer ' + token }
            const dupeSet = new Set(dupes)
            const keep = all.filter((_, i) => !dupeSet.has(i))
            const touched = [...new Set(dupes.map(i => all[i].uri).concat(dupes.map(i => {
                const t = all[i]; const k = `${t.name.toLowerCase()}|${firstArtist(t)}`
                const first = all.find(x => `${x.name.toLowerCase()}|${firstArtist(x)}` === k)
                return first.uri
            })))]
            // Spotify can only remove every copy of a song, so remove them, then put one copy back in place
            for (let i = 0; i < touched.length; i += 100) {
                await axios.delete(`${API}/playlists/${playlistId}/items`, { headers, data: { items: touched.slice(i, i + 100).map(uri => ({ uri })) } })
            }
            const touchedSet = new Set(touched)
            for (let pos = 0; pos < keep.length; pos++) {
                if (touchedSet.has(keep[pos].uri)) {
                    await axios.post(`${API}/playlists/${playlistId}/items`, { uris: [keep[pos].uri], position: pos }, { headers })
                }
            }
            setMessage(`Removed ${dupes.length} duplicate${dupes.length === 1 ? '' : 's'}`)
            setAll(null)
            onChanged && onChanged()
        } catch (e) {
            setMessage("Couldn't clean up this playlist. Try again.")
        }
        setBusy(false)
        setConfirm(false)
    }

    return (
        <>
            <div className="plTools">
                <label className="plFind">
                    <svg viewBox="0 0 24 24" width="16" height="16"><circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" fill="none"/><path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                    <input className="no-outline" type="search" placeholder="Find in playlist" value={query} onChange={e => setQuery(e.target.value)} />
                </label>
                <select className="plSort no-outline" value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort by">
                    {SORTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
            </div>
            {isOwner && dupes.length > 0 && !query && (
                <button className={`plDupes no-outline ${confirm ? 'confirm' : ''}`} onClick={removeDupes} disabled={busy}>
                    {busy ? 'Cleaning up…' : confirm ? `Tap again to remove ${dupes.length} duplicate${dupes.length === 1 ? '' : 's'}`
                        : `${dupes.length} duplicate song${dupes.length === 1 ? '' : 's'} found · Remove`}
                </button>
            )}
            {shown && needAll && !all && <p className="plHint">Loading the whole playlist…</p>}
            {shown && shown.length === 0 && <p className="plHint">No songs match “{query}”.</p>}
            <TrackList ref={shown ? null : lastRef} tracks={shown || tracks} playContextTrack={playContextTrack}/>
        </>
    )
}
