import React from 'react'
import {useState, useEffect, useContext} from 'react'
import axios from 'axios'

import makeAxiosRequest from '../../utilities/makeAxiosRequest'
import getLocale from '../../utilities/locale'
import useId from '../../utilities/hooks/useId'
import { isSaved, setSaved } from '../../utilities/library'
import { spotifyGet } from '../../utilities/spotify'
import putWithToken from '../../utilities/putWithToken'
import {TokenContext, LoginContext, MessageContext, PlayContext} from '../../utilities/context'

import PageBanner from '../featured-components/PageBanner'
import PlayListFunctions from '../featured-components/PlayListFunctions'
import AboutMenu from '../featured-components/AboutMenu'
import Loading from '../featured-components/Loading'

export default function ArtistPage() {
    const id = useId('artist')
    const token = useContext(TokenContext)
    const loggedIn = useContext(LoginContext)
    const setMessage = useContext(MessageContext)
    const [loading, setLoading] = useState(true)
    const setPlay = useContext(PlayContext)

    const [bannerInfo, setbannerInfo] = useState({
        name: '',
        description: '',
        user: [],
        followers: 0,
        primary_color: 'rgb(83, 83, 83)',
        images: [],
        total: 0
    })

    const [, locale] = getLocale()

    const [tracks, setTracks] = useState([])
    const [album, setAlbum] = useState([])
    const [single, setSingle] = useState([])
    const [appear, setAppear] = useState([])
    const [compilation, setCompilation] = useState([])
    const [related, setRelated] = useState([])
    const [follow, setFollow] = useState(false)
    const [uri, setUri] = useState('')

    const source = axios.CancelToken.source()
    useEffect(() => {
        setTracks([])
        setAlbum([])
        setSingle([])
        setAppear([])
        setCompilation([])
        setRelated([])
        setFollow(false)
        setUri('')
        setLoading(true)
        
        const [artistSource, requestArtist] = makeAxiosRequest(`https://api.spotify.com/v1/artists/${id}`)
        const [albumSource, requestAlbum] = makeAxiosRequest(`https://api.spotify.com/v1/artists/${id}/albums?include_groups=album&country=${locale}`)
        const [singleSource, requestSingle] = makeAxiosRequest(`https://api.spotify.com/v1/artists/${id}/albums?include_groups=single&country=${locale}`)
        const [appearSource, requestAppear] = makeAxiosRequest(`https://api.spotify.com/v1/artists/${id}/albums?include_groups=appears_on&country=${locale}`)
        const [compilationSource, requestCompilation] = makeAxiosRequest(`https://api.spotify.com/v1/artists/${id}/albums?include_groups=compilation&country=${locale}`)
        // Each part may fail on its own (Spotify retired some endpoints) without blanking the page
        const safe = (req) => req().catch(() => null)
        const items = (d) => (d && d.items) || []

        if (loggedIn && id){
            isSaved('artist', id, token).then(setFollow).catch(() => {})
        }

        const makeRequest = async ()=> {
            const [artistData, albumData, singleData, appearData, compilationData] =
                await Promise.all([safe(requestArtist), safe(requestAlbum), safe(requestSingle), safe(requestAppear), safe(requestCompilation)])
            if (artistData) {
                const {name, followers, primary_color, images, uri} = artistData
                setbannerInfo(bannerInfo => ({...bannerInfo, name, followers: followers || {total: 0}, primary_color: primary_color || bannerInfo.primary_color, images: images || []}))
                setUri(uri)
                // "Popular" songs: Spotify removed the top-tracks endpoint, so use search for this artist
                if (name) {
                    const q = encodeURIComponent(`artist:"${name}"`)
                    const searchUrl = `https://api.spotify.com/v1/search?q=${q}&type=track&limit=20&market=from_token`
                    const res = token ? await spotifyGet(searchUrl, token) : await safe(makeAxiosRequest(searchUrl.replace('&market=from_token', ''))[1])
                    const found = ((res && res.tracks && res.tracks.items) || [])
                        .filter(t => (t.artists || []).some(a => a.id === id))
                    const seen = new Set()
                    const unique = found.filter(t => { const k = t.name.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true })
                    setTracks(unique.slice(0, 5))
                }
            }
            setAlbum(items(albumData))
            setSingle(items(singleData))
            setAppear(items(appearData))
            setCompilation(items(compilationData))
            setLoading(false)
        }

        if (id){
            makeRequest()
        }
        return () => {
            artistSource.cancel()
            albumSource.cancel()
            singleSource.cancel()
            appearSource.cancel()
            compilationSource.cancel()
            source.cancel()
        }
    // eslint-disable-next-line
    }, [id])

    const followArtist = () => {
        if (!loggedIn) return
        setSaved('artist', id, token, !follow)
            .then(() => {
                setMessage(follow ? 'Unfollowed' : 'Following')
                setFollow(!follow)
            })
            .catch(() => setMessage("Couldn't update follow. Try again."))
    }

    const playContext = () => {
        const body = {
            context_uri: uri
        }
        const request = putWithToken(`https://api.spotify.com/v1/me/player/play`, token, source, body)
        request()
            .then(response => {
                if (response.status === 204){
                    setTimeout(() => setPlay(), 500)
                }else{
                    setMessage(`ERROR: Something went wrong! Server response: ${response.status}`)
                }
            })
            .catch(error => setMessage(`ERROR: ${error}`))
    }

    const playContextTrack = (trackUri) => {
        const body = {
            uris: [trackUri]
        }
        const request = putWithToken(`https://api.spotify.com/v1/me/player/play`, token, source, body)
        request()
            .then(response => {
                if (response.status === 204){
                    setTimeout(() => setPlay(), 500)
                }else{
                    setMessage(`ERROR: Something went wrong! Server response: ${response.status}`)
                }
            })
            .catch(error => setMessage(`ERROR: ${error}`))
    }

    return (
        loading ? 
            <Loading /> 
            : 
            <div className='listPage' >
                <PageBanner pageTitle='artist' bannerInfo={bannerInfo}/>
                <div className="playListContent">
                    <div className="playListOverlay" style={{backgroundColor: `${bannerInfo.primary_color}`}}></div>
                    <PlayListFunctions type='artist' follow={follow} onFollow={followArtist} setMessage={setMessage} playContext={playContext}/>
                    <div className="page-content">
                        <AboutMenu id={id} related = {related} tracks={tracks} album={album} single={single} appear={appear} compilation={compilation} playContextTrack={playContextTrack}/>
                    </div>
                </div>
            </div>
    )
}


