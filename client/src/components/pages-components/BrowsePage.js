import React from 'react'
import { Link } from 'react-router-dom'

import PageTitle from '../featured-components/PageTitle'
import GENRES from '../../utilities/genres'

const COLORS = ['#c026d3', '#7c3aed', '#2563eb', '#0891b2', '#059669', '#d97706',
    '#dc2626', '#db2777', '#4f46e5', '#0d9488', '#9333ea', '#ea580c', '#475569', '#16a34a']

export default function BrowsePage() {
    return (
        <div className="page-content">
            <div className='browsePage'>
                <PageTitle name='Browse All' />
                <div className="catGrid">
                    {GENRES.map((g, i) => (
                        <Link key={g.id} to={`/genre/${g.id}`} className="catTile" style={{ backgroundColor: COLORS[i % COLORS.length] }}>
                            <span className="catName">{g.name}</span>
                            <span className="catGlyph" aria-hidden="true">{g.name.charAt(0)}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}
