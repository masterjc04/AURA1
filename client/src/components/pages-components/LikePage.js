import React from 'react';
import {useEffect, useState, useContext} from 'react'
import axios from 'axios'

import PageBanner from '../featured-components/PageBanner'
import PlayListFunctions from '../featured-components/PlayListFunctions'
import TrackList from '../featured-components/TrackList'

import {TokenContext, UserContext} from '../../utilities/context'
import useTokenScroll from '../../utilities/hooks/useTokenScroll'
import reqWithToken from '../../utilities/reqWithToken'
import putWithToken from '../../utilities/putWithToken'
import Loading from '../featured-components/Loading'


const LikePage = () => {
    const token = useContext(TokenContext)
    const user = useContext(UserContext)

    const bannerInfo = {
        name: 'Liked Songs',
        description: '',
        user: [user],
        total: null,
        followers: 0,
        primary_color: 'rgb(70, 62, 118)',
        images: [{url: '/liked-songs.svg'}],
    }
    const [tracks, setTracks] = useState([])
    const [loaded, setLoaded] = useState(false)
    const source = axios.CancelToken.source()
    const [setNext, lastRef] = useTokenScroll(setTracks, token, source)

    useEffect(() => {
        const requestPlaylist = reqWithToken('https://api.spotify.com/v1/me/tracks?limit=50', token, source)

        requestPlaylist()
            .then((data) => {
                setLoaded(true)
                if (!data || !data.data) return
                const _tracks = data.data.items
                setTracks(tracks => [...tracks, ..._tracks.map((track) => track.track)])
                setNext(data.data.next)
            })
            .catch((error) => { setLoaded(true); console.log(error) })
        
        return () => source.cancel()
    // eslint-disable-next-line
    }, [])

    const playTracks = (trackUri) => {
        const track_uris = tracks.map(track => {
            return track.uri
        })
        const body = {
            uris: track_uris.slice(0, 100)
        }

        const request = putWithToken(`https://api.spotify.com/v1/me/player/play`, token, source, body)
        request()
            .then(response => {
                console.log(response)
            })
            .catch(error => console.log(error))
    }

    const playTrack = (uri) => {
        const all = tracks.map(t => t.uri)
        const start = Math.max(0, all.indexOf(uri))
        const body = {
            uris: all.slice(start, start + 100)
        }
        const request = putWithToken(`https://api.spotify.com/v1/me/player/play`, token, source, body)
        request()
            .then(response => {
                console.log(response)
            })
            .catch(error => console.log(error))
    }

    if (!loaded) return <Loading />

    return (
        <div className='listPage'>
            <PageBanner pageTitle='playlist' bannerInfo={bannerInfo}/>
            <div className="playListContent">
                <div className="playListOverlay" style={{backgroundColor: `${bannerInfo.primary_color}`}}></div>
                <PlayListFunctions type='playOnly' playContext={playTracks}/>
                <div className="page-content">
                    <TrackList ref={lastRef} tracks={tracks} playContextTrack={playTrack}/>
                    {tracks.length === 0 && <p className="homeHint" style={{padding: '24px 0'}}>Songs you like will appear here. Tap the heart on any song to save it.</p>}
                </div>
            </div>
        </div>
    );
}

export default LikePage;

