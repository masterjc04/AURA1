import React, { useEffect, useState } from 'react'
import makeAxiosRequest from '../../utilities/makeAxiosRequest'
import QueryPage from '../pages-components/QueryPage'
import MobileAvatar from './MobileAvatar'
import Icon from '../icons'

// AURA's own tile colours
const COLORS = ['#c026d3', '#7c3aed', '#2563eb', '#0891b2', '#059669', '#d97706',
    '#dc2626', '#db2777', '#4f46e5', '#0d9488', '#9333ea', '#ea580c', '#475569', '#16a34a']

export default function MobileSearch({ query, setQuery }) {
    const [categories, setCategories] = useState([])

    useEffect(() => {
        const [source, req] = makeAxiosRequest('https://api.spotify.com/v1/browse/categories?limit=50')
        req().then(d => { if (d && d.categories) setCategories(d.categories.items) }).catch(() => {})
        return () => source.cancel()
    }, [])

    return (
        <div className="mPage mSearch">
            <div className="mTopBar">
                <MobileAvatar />
                <h1 className="mTitle">Search</h1>
            </div>
            <label className="mSearchBox">
                <Icon name="N-Search" />
                <input
                    className="no-outline"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="What do you want to listen to?"
                    autoCorrect="off" autoCapitalize="off" spellCheck="false" maxLength="80"
                />
                {query && <button className="mSearchClear no-outline" onClick={() => setQuery('')} aria-label="Clear">✕</button>}
            </label>

            {query ? (
                <div className="mSearchResults"><QueryPage query={query} /></div>
            ) : (
                <>
                    <h2 className="mSection">Browse all</h2>
                    <div className="catGrid">
                        {categories.map((c, i) => (
                            <a key={c.id} href={`/genre/${c.id}`} className="catTile" style={{ backgroundColor: COLORS[i % COLORS.length] }}>
                                <span className="catName">{c.name}</span>
                                {c.icons && c.icons[0] && <img className="catImg" src={c.icons[0].url} alt="" loading="lazy" />}
                            </a>
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}
