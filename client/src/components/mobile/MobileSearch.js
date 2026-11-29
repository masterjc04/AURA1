import React from 'react'
import { Link } from 'react-router-dom'
import GENRES from '../../utilities/genres'
import QueryPage from '../pages-components/QueryPage'
import MobileAvatar from './MobileAvatar'
import Icon from '../icons'

// AURA's own tile colours
const COLORS = ['#c026d3', '#7c3aed', '#2563eb', '#0891b2', '#059669', '#d97706',
    '#dc2626', '#db2777', '#4f46e5', '#0d9488', '#9333ea', '#ea580c', '#475569', '#16a34a']

export default function MobileSearch({ query, setQuery }) {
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
                        {GENRES.map((c, i) => (
                            <Link key={c.id} to={`/genre/${c.id}`} className="catTile" style={{ backgroundColor: COLORS[i % COLORS.length] }}>
                                <span className="catName">{c.name}</span>
                                <span className="catGlyph" aria-hidden="true">{c.name.charAt(0)}</span>
                            </Link>
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}
