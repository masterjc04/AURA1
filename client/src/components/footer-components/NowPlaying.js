import React, {useContext, useEffect, useState} from 'react'
import Icon from '../icons'

import { MessageContext, TokenContext } from '../../utilities/context';
import { isSaved, setSaved } from '../../utilities/library';


export default function NowPlaying({playInfo}) {
    const setMessage = useContext(MessageContext)
    const token = useContext(TokenContext)
    const {album, artists, name, id} = playInfo
    const [liked, setLiked] = useState(false)

    useEffect(() => {
        let active = true
        setLiked(false)
        if (id && token) isSaved('track', id, token).then(s => { if (active) setLiked(s) })
        return () => { active = false }
    }, [id, token])

    const toggleLike = () => {
        const next = !liked
        setLiked(next)
        setSaved('track', id, token, next)
            .then(() => setMessage(next ? 'Added to Liked Songs' : 'Removed from Liked Songs'))
            .catch(() => {
                setLiked(!next)
                setMessage('Could not update Liked Songs, try again')
            })
    }

    let imageUrl
    if (album.images && album.images.length !== 0){
        imageUrl = album.images[album.images.length - 1].url
    }

    return (
        <div className="now-playing">

            <div className="player-cover">
                {imageUrl ? 
                    <img draggable="false" loading="eager" src={imageUrl} alt=""></img>
                    :
                    <div>
                        <Icon name='Music2'/>
                    </div>
                }
            </div>

            <div className="player-info" style={{display: name === ''? 'none':null}}>

                <div className="player-info-track ellipsis-one-line">
                    <a href={`/album/${album.id}?highlight=${id}`}>{name}</a>
                </div>

                <div className="player-info-artist ellipsis-one-line">
                    {artists.map((artist, index) => {  
                        return <a href={`/artist/${artist.id}`} key={index}>{artist.name}</a>
                    })} 
                </div>

            </div>

            <div className="player-like" style={{display: name === ''? 'none':null}}>
                <button title={liked ? 'Remove from Liked Songs' : 'Save to your Liked Songs'} className="player-like-button no-outline" style={{color: liked ? 'var(--spotify-green)' : null}} onClick={toggleLike}>
                    <Icon name='Heart' fill={liked} />
                </button>
            </div>
        
        </div>
    )
}
