import React, { useEffect, useState } from 'react'
import Sheet from './Sheet'

// Shown when you press play but no Spotify device is available
export default function NoDeviceSheet() {
    const [open, setOpen] = useState(false)
    useEffect(() => {
        const show = () => setOpen(true)
        window.addEventListener('aura-no-device', show)
        return () => window.removeEventListener('aura-no-device', show)
    }, [])
    const isPhone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
    return (
        <Sheet open={open} onClose={() => setOpen(false)} className="noDeviceSheet">
            <div className="ndBody">
                <div className="ndIcon">♫</div>
                <h2>Start Spotify to listen</h2>
                <p>
                    {isPhone
                        ? 'Phone browsers can\'t play music directly. Open the Spotify app on this phone, play any song for a second, then come back to AURA – it will take over from there.'
                        : 'Open Spotify on any of your devices, then press play again in AURA.'}
                </p>
                <a className="ndButton" href="spotify:" onClick={() => setOpen(false)}>Open Spotify app</a>
                <button className="ndLater no-outline" onClick={() => setOpen(false)}>Not now</button>
            </div>
        </Sheet>
    )
}
