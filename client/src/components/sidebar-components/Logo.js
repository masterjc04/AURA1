import React from 'react'

// AURA wordmark logo in svg format
export default function Logo() {
    return (
        <a href="/" className="logo-link no-outline">
            <div className='logo'>
                <svg viewBox="0 0 1134 340" className="spotify-logo">
                    <title>AURA</title>
                    <defs>
                        <linearGradient id="auraLogoGrad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" stopColor="#c084fc"/>
                            <stop offset="0.5" stopColor="#8b5cf6"/>
                            <stop offset="1" stopColor="#22d3ee"/>
                        </linearGradient>
                    </defs>
                    <circle cx="170" cy="170" r="150" fill="none" stroke="url(#auraLogoGrad)" strokeWidth="28"/>
                    <circle cx="170" cy="170" r="88" fill="none" stroke="url(#auraLogoGrad)" strokeWidth="22" opacity="0.75"/>
                    <circle cx="170" cy="170" r="34" fill="url(#auraLogoGrad)"/>
                    <text x="380" y="255" fill="currentColor" fontFamily="Helvetica, Arial, sans-serif"
                        fontWeight="700" fontSize="250" letterSpacing="10">AURA</text>
                </svg>
            </div>
        </a>
    )
}
