import React, {useContext} from 'react';
import {useHistory} from 'react-router-dom'
import Icon from '../icons'
import {LoginContext, MessageContext, TokenContext, UserContext, LibraryContext} from '../../utilities/context'
import {createPlaylist} from '../../utilities/library'

// Shared logic: ask for a name, create the playlist on Spotify, refresh the list and open it.
export function useCreatePlaylist() {
    const loggedIn = useContext(LoginContext)
    const setMessage = useContext(MessageContext)
    const token = useContext(TokenContext)
    const user = useContext(UserContext)
    const {refreshPlaylist} = useContext(LibraryContext)
    const history = useHistory()

    return async () => {
        if (!loggedIn) return
        const name = window.prompt('Name your new playlist', 'My AURA playlist')
        if (name === null) return
        const finalName = name.trim() || 'My AURA playlist'
        try {
            const playlist = await createPlaylist(token, user && user.id, finalName)
            setMessage(`Created "${finalName}"`)
            refreshPlaylist()
            if (playlist && playlist.id) history.push(`/playlist/${playlist.id}`)
        } catch (err) {
            setMessage('Could not create the playlist, try again')
        }
    }
}

// Sidebar button (computer view)
function CreatePlaylist() {
    const loggedIn = useContext(LoginContext)
    const create = useCreatePlaylist()

    return (
        <button
            className="create-button no-outline"
            onClick={create}
            {...(loggedIn ? {} : {'data-tip': 'create', 'data-for': 'tooltip', 'data-event': 'click'})}
        >
            <div className="playlist-icon">
                <Icon name='Create' />
            </div>
            <span className="featured-label">Create Playlist</span>
        </button>
    );
}

// Button shown at the top of Your Library (useful on phones, where the sidebar is hidden)
export function NewPlaylistButton() {
    const create = useCreatePlaylist()
    return (
        <button className="newPlaylistButton no-outline" onClick={create}>
            <span className="newPlaylistPlus">+</span> New playlist
        </button>
    )
}

export default CreatePlaylist;
