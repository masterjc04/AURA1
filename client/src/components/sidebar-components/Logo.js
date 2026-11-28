import React from 'react'

// AURA wordmark logo in svg format
export default function Logo() {
    return (
        <a href="/" className="logo-link no-outline">
            <div className='logo'>
                <svg viewBox="0 0 1134 340" className="spotify-logo">
                    <title>AURA</title>
                    <circle cx="170" cy="170" r="150" fill="none" stroke="currentColor" strokeWidth="28"/>
                    <circle cx="170" cy="170" r="88" fill="none" stroke="currentColor" strokeWidth="22" opacity="0.7"/>
                    <circle cx="170" cy="170" r="34" fill="currentColor"/>
                    <text x="380" y="255" fill="currentColor" fontFamily="Helvetica, Arial, sans-serif"
                        fontWeight="700" fontSize="250" letterSpacing="10">AURA</text>
                </svg>
            </div>
        </a>
    )
}
