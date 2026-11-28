// eslint-disable-next-line
import React, { useState, useRef, useCallback, useContext } from 'react';
import axios from 'axios'
import makeAxiosRequest from '../makeAxiosRequest'
import reqWithToken from '../reqWithToken'
import { TokenContext } from '../context'

function useInfiScroll(setList){
    const [next, setNext] = useState(null) 
    const token = useContext(TokenContext)

    const observer = useRef()
    const lastRef = useCallback(node => {
        if (observer.current) observer.current.disconnect()
        observer.current = new IntersectionObserver(entries => {
            if(entries[0].isIntersecting && next){
                const [, proxyRequest] = makeAxiosRequest(next)
                const makeRequest = token
                    ? () => reqWithToken(next, token, axios.CancelToken.source())().then(res => (res && res.data) ? res.data : proxyRequest())
                    : proxyRequest
                makeRequest()
                    .then(data => {
                        if (!data || (!data.items && !data.playlists)) return
                        let resultList, next
                        if (data.items && data.items[0] && (data.items[0].track || data.items[0].item)){
                            resultList = data.items.map(entry => entry.track || entry.item).filter(Boolean)
                        }else{
                            resultList = data.items || data.playlists.items
                        }

                        if (data.playlists){
                            next = data.playlists.next
                        }else{
                            next = data.next
                        }

                        setList(tracks => [...tracks, ...resultList])
                        setNext(next)
                    })
                    .catch(error => console.log(error))
            }
        }, {threshold: 0.75})
        if (node) observer.current.observe(node)
    // eslint-disable-next-line
    }, [next])

    return [setNext, lastRef]
}

export default useInfiScroll