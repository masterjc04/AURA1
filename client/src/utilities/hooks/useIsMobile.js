import { useEffect, useState } from 'react'

const QUERY = '(max-width: 767px)'

// true when the screen is phone-sized
export default function useIsMobile() {
    const get = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia(QUERY).matches
    const [isMobile, setIsMobile] = useState(get)
    useEffect(() => {
        const mq = window.matchMedia(QUERY)
        const update = () => setIsMobile(mq.matches)
        if (mq.addEventListener) mq.addEventListener('change', update)
        else mq.addListener(update)
        return () => {
            if (mq.removeEventListener) mq.removeEventListener('change', update)
            else mq.removeListener(update)
        }
    }, [])
    return isMobile
}
