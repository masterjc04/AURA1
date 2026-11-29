import React, { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TokenContext, LoginContext } from '../../utilities/context'
import { spotifyGet, imageOf, linkOf } from '../../utilities/spotify'
import makeAxiosRequest from '../../utilities/makeAxiosRequest'
import CollectionRow from '../featured-components/CollectionRow'
import MobileAvatar from './MobileAvatar'

const API = 'https://api.spotify.com/v1'
const LIKED = { id: 'liked', to: '/tracks', name: 'Liked Songs', images: [{ url: '/liked-songs.svg' }], type: 'liked' }
const CHIPS = ['All', 'Music', 'Podcasts']

function QuickTile({ item }) {
    const img = imageOf(item)
    const round = item.type === 'artist'
    const href = linkOf(item)
    const inner = (
        <>
            <div className={`qtImg ${round ? 'round' : ''}`}>{img ? <img src={img} alt="" loading="lazy" /> : null}</div>
            <div className="qtName">{item.name}</div>
        </>
    )
    return href.startsWith('http')
        ? <a className="quickTile" href={href} target="_blank" rel="noopener noreferrer">{inner}</a>
        : <Link className="quickTile" to={href}>{inner}</Link>
}

function PodcastRow({ name, items }) {
    return (
        <div className="CollectionRow">
            <div className="RowTitle"><h1 className="mRowTitle">{name}</h1></div>
            <div className="hScroll">
                {items.map(show => (
                    <a key={show.id} className="hCard" href={linkOf(show)} target="_blank" rel="noopener noreferrer">
                        <div className="hCardImg">{imageOf(show) && <img src={imageOf(show)} alt="" loading="lazy" />}</div>
                        <div className="hCardTitle">{show.name}</div>
                        <div className="hCardSub">{show.publisher}</div>
                    </a>
                ))}
            </div>
        </div>
    )
}

function NewReleaseCard({ album }) {
    if (!album) return null
    const artist = (album.artists && album.artists[0]) || {}
    return (
        <div className="newRelease">
            <div className="nrHead">
                <div className="nrArtistImg">{imageOf(album) && <img src={imageOf(album)} alt="" />}</div>
                <div>
                    <div className="nrLabel">New release from</div>
                    <div className="nrArtist">{artist.name}</div>
                </div>
            </div>
            <Link to={`/album/${album.id}`} className="nrCard">
                <div className="nrCover">{imageOf(album) && <img src={imageOf(album)} alt="" />}</div>
                <div className="nrInfo">
                    <div className="nrType">{album.album_type === 'single' ? 'Single' : 'Album'}</div>
                    <div className="nrTitle">{album.name}</div>
                    <div className="nrSub">{(album.artists || []).map(a => a.name).join(', ')}</div>
                    <div className="nrPlay">▶</div>
                </div>
            </Link>
        </div>
    )
}

export default function MobileHome() {
    const token = useContext(TokenContext)
    const loggedIn = useContext(LoginContext)
    const [chip, setChip] = useState('All')
    const [data, setData] = useState({ quick: [LIKED], rows: [], shows: [], newRelease: null, categories: [] })

    useEffect(() => {
        let active = true
        if (loggedIn && token) {
            Promise.all([
                spotifyGet(`${API}/me/player/recently-played?limit=50`, token),
                spotifyGet(`${API}/me/playlists?limit=30`, token),
                spotifyGet(`${API}/me/top/artists?limit=20&time_range=short_term`, token),
                spotifyGet(`${API}/me/albums?limit=20`, token),
                spotifyGet(`${API}/me/shows?limit=20`, token),
                spotifyGet(`${API}/me/following?type=artist&limit=50`, token),
            ]).then(async ([recent, playlists, artists, albums, shows, following]) => {
                if (!active) return
                // Recently played, unique by album / playlist / artist context
                const seen = new Set()
                const recentItems = []
                ;((recent && recent.items) || []).forEach(({ track, context }) => {
                    if (!track) return
                    if (context && context.type === 'playlist' && playlists) {
                        const pid = context.uri.split(':').pop()
                        const pl = (playlists.items || []).find(p => p && p.id === pid)
                        if (pl && !seen.has(pl.id)) { seen.add(pl.id); recentItems.push(pl); return }
                    }
                    const al = track.album
                    if (al && !seen.has(al.id)) { seen.add(al.id); recentItems.push({ ...al, type: 'album' }) }
                })
                const playlistItems = ((playlists && playlists.items) || []).filter(Boolean)
                const artistItems = (artists && artists.items) || []
                const albumItems = ((albums && albums.items) || []).map(i => i && i.album).filter(Boolean)
                const showItems = ((shows && shows.items) || []).map(i => i && i.show).filter(Boolean).map(s => ({ ...s, type: 'show' }))

                // Quick-access grid: Liked Songs + a mix of what you use most
                const pool = []
                const add = (x) => { if (x && !pool.find(p => p.id === x.id)) pool.push(x) }
                recentItems.slice(0, 3).forEach(add)
                artistItems.slice(0, 2).forEach(add)
                playlistItems.slice(0, 3).forEach(add)
                recentItems.slice(3).forEach(add)
                albumItems.forEach(add)
                const quick = [LIKED, ...pool].slice(0, 8)

                // New releases from artists you follow or play most (Spotify retired its
                // general new-releases feed, so AURA builds its own)
                const followed = (following && following.artists && following.artists.items) || []
                const releaseArtists = []
                ;[...artistItems.slice(0, 6), ...followed].forEach(a => { if (a && !releaseArtists.find(x => x.id === a.id)) releaseArtists.push(a) })
                const latest = await Promise.all(releaseArtists.slice(0, 10).map(a =>
                    spotifyGet(`${API}/artists/${a.id}/albums?include_groups=album,single&limit=3`, token)))
                if (!active) return
                const allReleases = []
                latest.forEach(d => ((d && d.items) || []).forEach(al => {
                    if (al && !allReleases.find(x => x.id === al.id)) allReleases.push({ ...al, type: 'album' })
                }))
                allReleases.sort((a, b) => String(b.release_date || '').localeCompare(String(a.release_date || '')))
                const newRelease = allReleases[0] || null

                const rows = []
                if (recentItems.length) rows.push({ name: 'Recently played', items: recentItems.slice(0, 12), kind: 'music' })
                if (artistItems.length) rows.push({ name: 'Your top artists', items: artistItems, kind: 'music' })
                if (playlistItems.length) rows.push({ name: 'Your playlists', items: playlistItems, kind: 'music' })
                if (allReleases.length) rows.push({ name: 'New from your artists', items: allReleases.slice(0, 15), kind: 'music' })
                if (albumItems.length) rows.push({ name: 'Saved albums', items: albumItems, kind: 'music' })
                if (showItems.length) rows.push({ name: 'Your podcasts', items: showItems, kind: 'podcasts' })

                setData({ quick, rows, shows: showItems, newRelease })
            })
        } else {
            const [source, req] = makeAxiosRequest(`${API}/browse/new-releases?limit=20`)
            req().then(d => {
                if (!active || !d || !d.albums) return
                setData(cur => ({ ...cur, rows: [{ name: 'New releases', items: d.albums.items, kind: 'music' }] }))
            }).catch(() => {})
            return () => { active = false; source.cancel() }
        }
        return () => { active = false }
    }, [loggedIn, token])

    const rows = data.rows.filter(r => chip === 'All' || (chip === 'Music' ? r.kind === 'music' : r.kind === 'podcasts'))
    const quick = chip === 'Podcasts' ? data.shows.slice(0, 8) : data.quick

    return (
        <div className="mPage mHome">
            <div className="mTopBar">
                <MobileAvatar />
                <div className="chips">
                    {CHIPS.map(c => (
                        <button key={c} className={`chip no-outline ${chip === c ? 'active' : ''}`} onClick={() => setChip(c)}>{c}</button>
                    ))}
                </div>
            </div>

            {quick.length > 0 && (
                <div className="quickGrid">
                    {quick.map(item => <QuickTile key={item.id} item={item} />)}
                </div>
            )}

            {loggedIn && chip !== 'Podcasts' && (
                <Link to="/stats" className="statsPromo">
                    <span className="statsPromoIcon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 20V11M12 20V4M19 20v-6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" fill="none"/></svg>
                    </span>
                    <span><b>Your stats</b><small>Top songs and artists, any time</small></span>
                    <span className="statsPromoGo">›</span>
                </Link>
            )}

            {chip !== 'Podcasts' && <NewReleaseCard album={data.newRelease} />}

            <div className="mRows">
                {rows.map(r => r.kind === 'podcasts'
                    ? <PodcastRow key={r.name} name={r.name} items={r.items} />
                    : <CollectionRow key={r.name} name={r.name} playlists={r.items} id={null} />)}
                {chip === 'Podcasts' && rows.length === 0 && <p className="homeHint">Podcasts you follow will show up here.</p>}
                {!loggedIn && <p className="homeHint">Log in with your Spotify account to see your music here.</p>}
            </div>
        </div>
    )
}
