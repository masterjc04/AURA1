import React, { useContext, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { UserContext, LoginContext } from '../../utilities/context'
import { useInstallPrompt } from '../sidebar-components/InstallCTA'
import Sheet from './Sheet'

// Round profile picture in the top-left; tap to open your profile menu
export default function MobileAvatar() {
    const user = useContext(UserContext) || {}
    const loggedIn = useContext(LoginContext)
    const [open, setOpen] = useState(false)
    const [canInstall, install] = useInstallPrompt()

    if (!loggedIn) {
        return (
            <a className="mAvatar mAvatarLogin" href={`${process.env.REACT_APP_BACK_URI}/login`}>Log in</a>
        )
    }

    const img = user.images && user.images.length ? user.images[0].url : null
    const initial = (user.display_name || '?').trim().charAt(0).toUpperCase()

    const logout = () => {
        axios(`${process.env.REACT_APP_BACK_URI}/logout`, { withCredentials: true })
            .finally(() => window.location.reload())
    }

    return (
        <>
            <button className="mAvatar no-outline" onClick={() => setOpen(true)} aria-label="Your profile">
                {img ? <img src={img} alt="" /> : <span>{initial}</span>}
            </button>
            <Sheet open={open} onClose={() => setOpen(false)} className="profileSheet">
                <div className="profileHead">
                    <div className="mAvatar mAvatarLarge">{img ? <img src={img} alt="" /> : <span>{initial}</span>}</div>
                    <div>
                        <div className="profileName">{user.display_name}</div>
                        <Link to={`/user/${user.id}`} className="profileLink" onClick={() => setOpen(false)}>View profile</Link>
                    </div>
                </div>
                <div className="sheetList">
                    {canInstall && <button className="sheetItem" onClick={() => { install(); setOpen(false) }}><span className="sheetIcon">⤓</span><span><b>Install AURA</b><small>Add AURA to your home screen</small></span></button>}
                    <Link className="sheetItem" to="/stats" onClick={() => setOpen(false)}><span className="sheetIcon">▥</span><span><b>Your stats</b><small>Top songs and artists, any time</small></span></Link>
                    <a className="sheetItem" href="https://www.spotify.com/account/" target="_blank" rel="noopener noreferrer"><span className="sheetIcon">⚙</span><span><b>Account</b><small>Manage your Spotify account</small></span></a>
                    <button className="sheetItem" onClick={logout}><span className="sheetIcon">⎋</span><span><b>Log out</b></span></button>
                </div>
            </Sheet>
        </>
    )
}
