import React from 'react'
import {useInstallPrompt} from '../sidebar-components/InstallCTA'

// AURA logo + install button shown in the header on phones
export default function MobileBrand() {
    const [canInstall, install] = useInstallPrompt()
    return (
        <div className="mobileBrand">
            <svg viewBox="0 0 340 340" className="mobileBrandMark" aria-hidden="true">
                <defs>
                    <linearGradient id="auraMobileGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#c084fc"/>
                        <stop offset="0.5" stopColor="#8b5cf6"/>
                        <stop offset="1" stopColor="#22d3ee"/>
                    </linearGradient>
                </defs>
                <circle cx="170" cy="170" r="140" fill="none" stroke="url(#auraMobileGrad)" strokeWidth="34"/>
                <circle cx="170" cy="170" r="78" fill="none" stroke="url(#auraMobileGrad)" strokeWidth="26" opacity="0.75"/>
                <circle cx="170" cy="170" r="32" fill="url(#auraMobileGrad)"/>
            </svg>
            <span className="mobileBrandName">AURA</span>
            {canInstall && <button className="installPill no-outline" onClick={install}>Install</button>}
        </div>
    )
}
