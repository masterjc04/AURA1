import React, {useState, useEffect, useContext} from 'react'
import axios from 'axios'

import CollectionRow from '../featured-components/CollectionRow'

import makeAxiosRequest from '../../utilities/makeAxiosRequest'
import reqWithToken from '../../utilities/reqWithToken'
import getLocale from '../../utilities/locale'
import { TokenContext, LoginContext } from '../../utilities/context'

const LIKED_SONGS = {id: 'liked', to: '/tracks', description: 'Your favourite tracks', name: 'Liked Songs', images: [{url: '/liked-songs.svg'}]}

// Home page. Logged in: rows built from your own library (these Spotify endpoints work for every app).
// Logged out: Spotify's public browse categories, if Spotify still provides them.
export default function HomePage() {
    const token = useContext(TokenContext)
    const loggedIn = useContext(LoginContext)
    const [rows, setRows] = useState([])

    useEffect(() => {
        let active = true
        setRows([])

        if (loggedIn && token) {
            const source = axios.CancelToken.source()
            const get = (url) => reqWithToken(url, token, source)().then(res => (res && res.data) ? res.data : null).catch(() => null)

            Promise.all([
                get('https://api.spotify.com/v1/me/player/recently-played?limit=40'),
                get('https://api.spotify.com/v1/me/playlists?limit=20'),
                get('https://api.spotify.com/v1/me/top/artists?limit=20&time_range=short_term'),
                get('https://api.spotify.com/v1/me/albums?limit=20'),
            ]).then(([recent, playlists, artists, albums]) => {
                if (!active) return
                const result = []

                if (recent && recent.items) {
                    const seen = new Set()
                    const recentAlbums = []
                    recent.items.forEach(({track}) => {
                        if (track && track.album && track.album.id && !seen.has(track.album.id)) {
                            seen.add(track.album.id)
                            recentAlbums.push({...track.album, type: 'album'})
                        }
                    })
                    if (recentAlbums.length) result.push({name: 'Recently played', items: recentAlbums})
                }
                if (playlists && playlists.items) {
                    const items = playlists.items.filter(Boolean)
                    if (items.length) result.push({name: 'Your playlists', items})
                }
                if (artists && artists.items && artists.items.length) {
                    result.push({name: 'Your top artists', items: artists.items})
                }
                if (albums && albums.items) {
                    const items = albums.items.map(i => i && i.album).filter(Boolean)
                    if (items.length) result.push({name: 'Saved albums', items})
                }
                setRows(result)
            })
            return () => { active = false; source.cancel() }
        }

        // Logged out
        const [language, locale] = getLocale()
        const [source, makeRequest] = makeAxiosRequest(`https://api.spotify.com/v1/browse/categories?limit=6&country=${locale}&locale=${language}_${locale}`)
        makeRequest()
            .then(async (data) => {
                if (!active || !data || !data.categories) return
                const results = await Promise.all(data.categories.items.map(async ({id, name}) => {
                    const [, req] = makeAxiosRequest(`https://api.spotify.com/v1/browse/categories/${id}/playlists?limit=9`)
                    try {
                        const res = await req()
                        const items = res && res.playlists ? res.playlists.items.filter(Boolean) : []
                        return items.length ? {name, id, items} : null
                    } catch (e) { return null }
                }))
                if (active) setRows(results.filter(Boolean))
            })
            .catch(() => {})
        return () => { active = false; source.cancel() }
    }, [loggedIn, token])

    return (
        <div className="page-content">
            <div className='pageContent'>
                <CollectionRow name='Made for you' id={null} playlists={[LIKED_SONGS]}/>
                {rows.map((row) => (
                    <CollectionRow name={row.name} key={row.name} id={row.id || null} playlists={row.items}/>
                ))}
                {!loggedIn && rows.length === 0 &&
                    <p className="homeHint">Log in with your Spotify account to see your music here.</p>}
            </div>
        </div>
    )
}
