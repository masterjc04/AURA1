import React, { useEffect, useState, useContext } from 'react'

import PageTitle from '../featured-components/PageTitle'
import PlayCard from '../featured-components/PlayCard'
import Loading from '../featured-components/Loading'

import useId from '../../utilities/hooks/useId'
import makeAxiosRequest from '../../utilities/makeAxiosRequest'
import { spotifyGet } from '../../utilities/spotify'
import { genreById } from '../../utilities/genres'
import { TokenContext } from '../../utilities/context'

// A genre / mood page built from search (Spotify's category endpoints are gone)
export default function GenrePage() {
    const id = useId()
    const token = useContext(TokenContext)
    const genre = genreById(id)
    const [lists, setLists] = useState(null)

    useEffect(() => {
        if (!id) return
        let active = true
        setLists(null)
        const type = genre.id === 'podcasts' ? 'show' : 'playlist'
        const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(genre.name)}&type=${type}&limit=40`
        const run = token ? () => spotifyGet(url, token) : () => makeAxiosRequest(url)[1]().catch(() => null)
        run().then(d => {
            if (!active) return
            const page = d && (d.playlists || d.shows)
            setLists(((page && page.items) || []).filter(Boolean).map(x => ({ ...x, type: x.type || type })))
        })
        return () => { active = false }
    // eslint-disable-next-line
    }, [id, token])

    return (
        <div className='GenrePage page-content'>
            <PageTitle name={genre.name}/>
            {lists === null ? <Loading /> : (
                <div className="browseGrid">
                    {lists.map(item => (
                        <PlayCard key={item.id} info={item} type={item.type}/>
                    ))}
                    {lists.length === 0 && <p className="homeHint">Nothing found for {genre.name} right now.</p>}
                </div>
            )}
        </div>
    )
}
