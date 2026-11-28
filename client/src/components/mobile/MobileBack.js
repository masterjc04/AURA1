import React from 'react'
import { useHistory } from 'react-router-dom'

// Back arrow shown at the top-left of pages on phones
export default function MobileBack() {
    const history = useHistory()
    const back = () => {
        if (window.history.length > 1) history.goBack()
        else history.push('/')
    }
    return (
        <button className="mBack no-outline" onClick={back} aria-label="Back">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
    )
}
