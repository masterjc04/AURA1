import React, { useContext } from 'react'
import { useHistory } from 'react-router-dom'
import { LoginContext, MessageContext, TokenContext, UserContext, LibraryContext } from '../../utilities/context'
import { createPlaylist } from '../../utilities/library'
import Sheet from './Sheet'

// The "Create" menu
export default function CreateSheet({ open, onClose }) {
    const loggedIn = useContext(LoginContext)
    const setMessage = useContext(MessageContext)
    const token = useContext(TokenContext)
    const user = useContext(UserContext) || {}
    const { refreshPlaylist } = useContext(LibraryContext)
    const history = useHistory()

    const make = async (collaborative) => {
        onClose()
        if (!loggedIn) { window.location.href = `${process.env.REACT_APP_BACK_URI}/login`; return }
        const fallback = collaborative ? 'Our AURA playlist' : 'My AURA playlist'
        const name = window.prompt('Name your playlist', fallback)
        if (name === null) return
        try {
            const pl = await createPlaylist(token, user.id, name.trim() || fallback, collaborative)
            setMessage(collaborative ? 'Collaborative playlist created – share it with friends' : `Created "${pl.name}"`)
            refreshPlaylist()
            if (pl && pl.id) history.push(`/playlist/${pl.id}`)
        } catch (e) {
            setMessage('Could not create the playlist, try again')
        }
    }

    return (
        <Sheet open={open} onClose={onClose} className="createSheet">
            <div className="sheetList">
                <button className="sheetItem" onClick={() => make(false)}>
                    <span className="sheetIcon round">♫</span>
                    <span><b>Playlist</b><small>Create a playlist with songs or episodes</small></span>
                </button>
                <button className="sheetItem" onClick={() => make(true)}>
                    <span className="sheetIcon round"><span role="img" aria-label="">👥</span></span>
                    <span><b>Collaborative playlist</b><small>Make a playlist together with friends</small></span>
                </button>
            </div>
            <button className="sheetClose no-outline" onClick={onClose} aria-label="Close">✕</button>
        </Sheet>
    )
}
