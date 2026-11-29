import React, {useEffect, useState, useContext} from 'react'
import axios from 'axios'

import PageBanner from '../featured-components/PageBanner'
import PlayListFunctions from '../featured-components/PlayListFunctions'
import PlaylistTracks from '../featured-components/PlaylistTracks'
import Loading from '../featured-components/Loading'

import makeAxiosRequest from '../../utilities/makeAxiosRequest'
import {TokenContext, LoginContext, MessageContext, PlayContext, UserContext} from '../../utilities/context'
import useId from '../../utilities/hooks/useId'
import useInfiScroll from '../../utilities/hooks/useInfiScroll'
import putWithToken from '../../utilities/putWithToken'
import reqWithToken from '../../utilities/reqWithToken'
import { setSaved } from '../../utilities/library'

export default function PlayListPage({playlists, refreshPlaylist}) {
    const id = useId('playlist')
    const loggedIn = useContext(LoginContext)
    const token = useContext(TokenContext)
    const setMessage = useContext(MessageContext)
    const updatePlayer = useContext(PlayContext)
    const me = useContext(UserContext) || {}
    const [reloadKey, setReloadKey] = useState(0)

    const [loading, setLoading] = useState(true)

    const [bannerInfo, setbannerInfo] = useState({
        name: '',
        description: '',
        user: [],
        followers: 0,
        primary_color: '#262626',
        images: [],
    })
    const [tracks, setTracks] = useState([])
    const [like, setLike] = useState(false)
    const [setNext, lastRef] = useInfiScroll(setTracks)
    const [uri, setUri] = useState('')
    const source = axios.CancelToken.source()

    useEffect(() => {
        setLike(false)
        setUri('')
        setbannerInfo({
            name: '',
            description: '',
            user: [],
            followers: 0,
            primary_color: '#262626',
            images: [], 
        })
        setTracks([])
        setLoading(true)

        // Use your own login when available so private and newly created playlists load too
        const playlistUrl = `https://api.spotify.com/v1/playlists/${id}`
        const [playSource, proxyRequest] = makeAxiosRequest(playlistUrl)
        const makeRequest = token
            ? () => reqWithToken(playlistUrl, token, playSource)().then(res => {
                if (res && res.data) return res.data
                return proxyRequest()
            })
            : proxyRequest

        if (id){
            makeRequest()
            .then((data) => {
                const {name, description, owner, followers, primary_color, images, uri} = data
                const trackPage = data.tracks || data.items || {items: [], next: null}
                setbannerInfo(bannerInfo => ({...bannerInfo, name, description, user:[owner], followers: followers || {total: 0}, primary_color, images: images || []}))
                setTracks((trackPage.items || []).map((entry) => entry.track || entry.item).filter(Boolean))
                setNext(trackPage.next)
                setUri(uri)
                setLoading(false)
            })
            .catch((error) => {
                setLoading(false)
                setMessage(`ERROR: ${error}`)
            })
        }
        
        
        if (loggedIn && id){
            const playlistIds = playlists.map((playlist) => {
                return playlist.id
            })
            if (playlistIds.includes(id)){
                setLike(true)
            }
        }

        return () => {
            playSource.cancel()
            source.cancel()
        }
    // eslint-disable-next-line
    }, [id, loggedIn, reloadKey])

    const followPlaylist = () => {
        setSaved('playlist', id, token, !like)
            .then(() => {
                setMessage(like ? 'Removed from your Library' : 'Added to your Library')
                setLike(!like)
                setTimeout(() => refreshPlaylist(), 1000)
            })
            .catch(() => setMessage("Couldn't update your Library. Try again."))
    }

    const playContext = () => {
        const body = {
            context_uri: uri
        }
        const request = putWithToken(`https://api.spotify.com/v1/me/player/play`, token, source, body)
        request()
            .then(response => {
                if (response.status === 204){
                    setTimeout(() => updatePlayer(), 500)
                }else{
                    setMessage(`ERROR: Something went wrong! Server response: ${response.status}`)
                }
            })
            .catch(error => setMessage(`ERROR: ${error}`))
    }

    const playContextTrack = (trackUri) => {
        const body = {
            context_uri: uri,
            offset: {uri: trackUri}
        }
        const request = putWithToken(`https://api.spotify.com/v1/me/player/play`, token, source, body)
        request()
            .then(response => {
                if (response.status === 204){
                    setTimeout(() => updatePlayer(), 500)
                }else{
                    setMessage(`ERROR: Something went wrong! Server response: ${response.status}`)
                }
            })
            .catch(error => setMessage(`ERROR: ${error}`))
    }

    return (
        loading? 
        <Loading />
        : 
        <div className='listPage'>
            <PageBanner pageTitle='playlist' bannerInfo={bannerInfo}/>
            <div className="playListContent">
                <div className="playListOverlay" style={{backgroundColor: `${bannerInfo.primary_color}`}}></div>
                <PlayListFunctions onFollow={followPlaylist} follow={like} setMessage={setMessage} playContext={playContext}/>
                <div className="page-content">
                    <PlaylistTracks playlistId={id} tracks={tracks} lastRef={lastRef} playContextTrack={playContextTrack}
                        isOwner={!!(loggedIn && me.id && bannerInfo.user[0] && bannerInfo.user[0].id === me.id)}
                        onChanged={() => setReloadKey(k => k + 1)}/>
                </div>
            </div>
        </div>
    )
}
