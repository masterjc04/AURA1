import React, { useContext, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { TokenContext, UserContext } from '../../utilities/context'
import { spotifyGet, imageOf, linkOf, subtitleOf } from '../../utilities/spotify'
import MobileAvatar from './MobileAvatar'
import CreateSheet from './CreateSheet'
import Icon from '../icons'

const API = 'https://api.spotify.com/v1'
const FILTERS = [['playlist', 'Playlists'], ['album', 'Albums'], ['artist', 'Artists'], ['show', 'Podcasts']]
const SORTS = ['Recents', 'Alphabetical', 'Creator']

export default function MobileLibrary({ playlists }) {
    const token = useContext(TokenContext)
    const user = useContext(UserContext) || {}
    const [filter, setFilter] = useState(null)
    const [sort, setSort] = useState(0)
    const [grid, setGrid] = useState(() => { try { return localStorage.getItem('aura-lib-grid') === '1' } catch (e) { return false } })
    const [searching, setSearching] = useState(false)
    const [text, setText] = useState('')
    const [createOpen, setCreateOpen] = useState(false)
    const [extra, setExtra] = useState({ albums: [], artists: [], shows: [], likedCount: null })

    useEffect(() => {
        if (!token) return
        let active = true
        Promise.all([
            spotifyGet(`${API}/me/albums?limit=50`, token),
            spotifyGet(`${API}/me/following?type=artist&limit=50`, token),
            spotifyGet(`${API}/me/shows?limit=50`, token),
            spotifyGet(`${API}/me/tracks?limit=1`, token),
        ]).then(([albums, artists, shows, liked]) => {
            if (!active) return
            setExtra({
                albums: ((albums && albums.items) || []).map(i => i.album && { ...i.album, addedAt: i.added_at }).filter(Boolean),
                artists: (artists && artists.artists && artists.artists.items) || [],
                shows: ((shows && shows.items) || []).map(i => i.show && { ...i.show, type: 'show', addedAt: i.added_at }).filter(Boolean),
                likedCount: liked ? liked.total : null,
            })
        })
        return () => { active = false }
    }, [token])

    const toggleGrid = () => {
        setGrid(g => { try { localStorage.setItem('aura-lib-grid', g ? '0' : '1') } catch (e) {} return !g })
    }

    const items = useMemo(() => {
        let list = [
            ...(playlists || []).filter(Boolean).map((p, i) => ({ ...p, type: 'playlist', order: i })),
            ...extra.albums.map((a, i) => ({ ...a, order: i + 0.5 })),
            ...extra.artists.map((a, i) => ({ ...a, type: 'artist', order: i + 0.7 })),
            ...extra.shows.map((s, i) => ({ ...s, order: i + 0.6 })),
        ]
        if (filter) list = list.filter(i => i.type === filter)
        if (text) list = list.filter(i => (i.name || '').toLowerCase().includes(text.toLowerCase()))
        const creator = (i) => (i.owner && i.owner.display_name) || (i.artists && i.artists[0] && i.artists[0].name) || i.publisher || i.name || ''
        if (sort === 0) list.sort((a, b) => a.order - b.order)
        if (sort === 1) list.sort((a, b) => (a.name || '').localeCompare(b.name || ''))
        if (sort === 2) list.sort((a, b) => creator(a).localeCompare(creator(b)))
        return list
    }, [playlists, extra, filter, text, sort])

    const showLiked = (!filter || filter === 'playlist') && (!text || 'liked songs'.includes(text.toLowerCase()))

    const Row = ({ item }) => {
        const href = linkOf(item)
        const img = imageOf(item)
        const content = (
            <>
                <div className={`libImg ${item.type === 'artist' ? 'round' : ''}`}>{img ? <img src={img} alt="" loading="lazy" /> : <Icon name="Music2" />}</div>
                <div className="libText">
                    <div className="libName">{item.name}</div>
                    <div className="libSub">{subtitleOf(item)}</div>
                </div>
            </>
        )
        return href.startsWith('http')
            ? <a className="libRow" href={href} target="_blank" rel="noopener noreferrer">{content}</a>
            : <Link className="libRow" to={href}>{content}</Link>
    }

    return (
        <div className="mPage mLibrary">
            <div className="mTopBar">
                <MobileAvatar />
                {searching ? (
                    <input className="libSearch no-outline" autoFocus placeholder="Search Your Library" value={text}
                        onChange={e => setText(e.target.value)} onBlur={() => { if (!text) setSearching(false) }} />
                ) : (
                    <h1 className="mTitle">Your Library</h1>
                )}
                <button className="iconBtn no-outline" onClick={() => setSearching(s => !s)} aria-label="Search Your Library"><Icon name="N-Search" /></button>
                <button className="iconBtn plus no-outline" onClick={() => setCreateOpen(true)} aria-label="Create">+</button>
            </div>

            <div className="chips libChips">
                {filter && <button className="chip no-outline clear" onClick={() => setFilter(null)} aria-label="Clear filter">✕</button>}
                {FILTERS.filter(([key]) => !filter || filter === key).map(([key, label]) => (
                    <button key={key} className={`chip no-outline ${filter === key ? 'active' : ''}`} onClick={() => setFilter(f => f === key ? null : key)}>{label}</button>
                ))}
            </div>

            <div className="libToolbar">
                <button className="libSort no-outline" onClick={() => setSort(s => (s + 1) % SORTS.length)}>⇅ {SORTS[sort]}</button>
                <button className="iconBtn no-outline" onClick={toggleGrid} aria-label={grid ? 'List view' : 'Grid view'}>{grid ? '☰' : '▦'}</button>
            </div>

            <div className={grid ? 'libGrid' : 'libList'}>
                {showLiked && (
                    <Link className="libRow" to="/tracks">
                        <div className="libImg"><img src="/liked-songs.svg" alt="" /></div>
                        <div className="libText">
                            <div className="libName accent">Liked Songs</div>
                            <div className="libSub"><span className="pin" role="img" aria-label="Pinned">📌</span> Playlist • {extra.likedCount != null ? `${extra.likedCount} songs` : (user.display_name || '')}</div>
                        </div>
                    </Link>
                )}
                {items.map(item => <Row key={item.type + item.id} item={item} />)}
                {items.length === 0 && !showLiked && <p className="homeHint">Nothing here yet.</p>}
            </div>

            <CreateSheet open={createOpen} onClose={() => setCreateOpen(false)} />
        </div>
    )
}
