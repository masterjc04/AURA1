import React, { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageContext, TokenContext } from '../../utilities/context'
import { isSaved, setSaved } from '../../utilities/library'
import { dominantColor } from '../../utilities/spotify'
import msTimeFormat from '../../utilities/utils'
import ProgressBar from '../footer-components/ProgressBar'
import ControlButton from '../footer-components/ControlButton'
import ConnectDevices from '../footer-components/ConnectDevices'
import Icon from '../icons'

// Floating mini player above the tab bar; tap it to open the full-screen player.
export default function MobilePlayer({
    playInfo, playbackState, playback, scrubPb,
    togglePlay, skipNext, skipPrev, toggleShuffle, toggleRepeat, seekPlayback, scrubPlayback,
    connectTip, setConnectTip,
}) {
    const token = useContext(TokenContext)
    const setMessage = useContext(MessageContext)
    const [expanded, setExpanded] = useState(false)
    const [liked, setLiked] = useState(false)
    const [color, setColor] = useState('#3b2a6b')

    const { album = {}, artists = [], name, id } = playInfo || {}
    const images = album.images || []
    const cover = images.length ? images[0].url : null
    const smallCover = images.length ? images[images.length - 1].url : null

    useEffect(() => { let a = true; dominantColor(smallCover || cover).then(c => { if (a) setColor(c) }); return () => { a = false } }, [cover, smallCover])

    useEffect(() => {
        let active = true
        setLiked(false)
        if (id && token) isSaved('track', id, token).then(s => { if (active) setLiked(s) })
        return () => { active = false }
    }, [id, token])

    const toggleLike = (e) => {
        if (e) e.stopPropagation()
        if (!id) return
        const next = !liked
        setLiked(next)
        setSaved('track', id, token, next)
            .then(() => setMessage(next ? 'Added to Liked Songs' : 'Removed from Liked Songs'))
            .catch(() => { setLiked(!next); setMessage('Could not update Liked Songs, try again') })
    }

    const stop = (fn) => (e) => { e.stopPropagation(); fn() }
    const artistNames = artists.map(a => a.name).join(', ')

    if (!name) {
        return (
            <div className="miniPlayer empty" onClick={() => setConnectTip(true)}>
                <div className="miniText"><div className="miniTitle">Nothing playing</div><div className="miniSub">Tap to pick a device</div></div>
                <button className="miniBtn no-outline" onClick={stop(() => setConnectTip(!connectTip))} aria-label="Devices"><Icon name="Speaker" /></button>
                {connectTip && <div className="mDevices" onClick={e => e.stopPropagation()}><ConnectDevices token={token} closeTip={() => setConnectTip(false)} /></div>}
            </div>
        )
    }

    return (
        <>
            <div className="miniPlayer" style={{ backgroundColor: color }} onClick={() => setExpanded(true)}>
                <div className="miniCover">{smallCover && <img src={smallCover} alt="" />}</div>
                <div className="miniText">
                    <div className="miniTitle">{name}</div>
                    <div className="miniSub">{artistNames}</div>
                </div>
                <button className="miniBtn no-outline" onClick={stop(() => setConnectTip(!connectTip))} aria-label="Devices"><Icon name="Speaker" /></button>
                <button className={`miniBtn no-outline ${liked ? 'liked' : ''}`} onClick={toggleLike} aria-label="Like"><Icon name="Heart" fill={liked} /></button>
                <button className="miniBtn play no-outline" onClick={stop(togglePlay)} aria-label={playbackState.play ? 'Pause' : 'Play'}>
                    <Icon name={playbackState.play ? 'Pause' : 'Play'} />
                </button>
                <div className="miniProgress"><div style={{ width: `${Math.min(100, playback * 100)}%` }} /></div>
            </div>
            {connectTip && <div className="mDevices"><ConnectDevices token={token} closeTip={() => setConnectTip(false)} /></div>}

            {expanded && (
                <div className="fullPlayer" style={{ background: `linear-gradient(180deg, ${color} 0%, #0b0a12 85%)` }}>
                    <div className="fpTop">
                        <button className="fpIcon no-outline" onClick={() => setExpanded(false)} aria-label="Close">⌄</button>
                        <div className="fpFrom">
                            <small>Playing from album</small>
                            <b>{album.name}</b>
                        </div>
                        <span className="fpIcon" />
                    </div>
                    <div className="fpCover">{cover && <img src={cover} alt="" />}</div>
                    <div className="fpInfo">
                        <div className="fpText">
                            <Link to={`/album/${album.id}?highlight=${id}`} className="fpTitle" onClick={() => setExpanded(false)}>{name}</Link>
                            <div className="fpArtists">
                                {artists.map((a, i) => (
                                    <Link key={a.id || i} to={`/artist/${a.id}`} onClick={() => setExpanded(false)}>{a.name}{i < artists.length - 1 ? ', ' : ''}</Link>
                                ))}
                            </div>
                        </div>
                        <button className={`fpLike no-outline ${liked ? 'liked' : ''}`} onClick={toggleLike} aria-label="Like"><Icon name="Heart" fill={liked} /></button>
                    </div>
                    <div className="fpProgress">
                        <ProgressBar extraClass="playback" value={playback} engageClass="engage" setValue={(r) => seekPlayback(r)} scrubFunction={scrubPlayback} />
                        <div className="fpTimes">
                            <span>{msTimeFormat(scrubPb || playbackState.progress)}</span>
                            <span>{msTimeFormat(playbackState.total_time)}</span>
                        </div>
                    </div>
                    <div className="fpControls">
                        <ControlButton title="Shuffle" icon="Shuffle" active={playbackState.shuffle} onClick={toggleShuffle} />
                        <ControlButton title="Previous" icon="TrackBack" onClick={skipPrev} />
                        <button className="fpPlay no-outline" onClick={togglePlay} aria-label={playbackState.play ? 'Pause' : 'Play'}>
                            <Icon name={playbackState.play ? 'Pause' : 'Play'} />
                        </button>
                        <ControlButton title="Next" icon="TrackNext" onClick={skipNext} />
                        <ControlButton title="Repeat" icon="Repeat" active={playbackState.repeat} onClick={toggleRepeat} />
                    </div>
                    <div className="fpBottom">
                        <button className="fpIcon no-outline" onClick={() => setConnectTip(!connectTip)} aria-label="Devices"><Icon name="Speaker" /></button>
                        <button className="fpIcon no-outline" aria-label="Share" onClick={() => {
                            const url = `https://open.spotify.com/track/${id}`
                            if (navigator.share) navigator.share({ title: name, url }).catch(() => {})
                            else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => setMessage('Link copied'))
                        }}>⇪</button>
                    </div>
                </div>
            )}
        </>
    )
}
