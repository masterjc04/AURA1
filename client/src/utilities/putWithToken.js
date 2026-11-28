import axios from 'axios'

const PLAY_URL = 'https://api.spotify.com/v1/me/player/play'

// When Spotify says there is no active device, pick one of the user's devices
// (e.g. the Spotify app on this phone) and start playback there instead.
async function playOnAvailableDevice(options, access_token) {
    const headers = { 'Authorization': 'Bearer ' + access_token }
    let devices = []
    try {
        const res = await axios.get('https://api.spotify.com/v1/me/player/devices', { headers })
        devices = (res.data && res.data.devices) || []
    } catch (e) { devices = [] }

    const usable = devices.filter(d => !d.is_restricted)
    const isPhone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
    const pick = usable.find(d => d.is_active)
        || (isPhone && usable.find(d => d.type === 'Smartphone'))
        || usable.find(d => d.name === 'AURA Player')
        || usable[0]

    if (!pick) {
        window.dispatchEvent(new CustomEvent('aura-no-device'))
        const err = new Error('No device available')
        err.noDevice = true
        throw err
    }
    return axios({ ...options, url: `${PLAY_URL}?device_id=${pick.id}` })
}

const putWithToken = (endpoint, access_token, cancelSource, data, method='PUT') =>{
    const request = async () => {
        const cancelToken = cancelSource.token
        const options = {
            url: endpoint,
            method,
            headers: { 
                'Authorization': 'Bearer ' + access_token,
                'Content-Type': 'application/json' },
            data,
            cancelToken
        };

        let result
        try{
            result = await axios(options)
        }catch (err){
            if (axios.isCancel(err)) return
            const status = err.response && err.response.status
            if (endpoint.startsWith(PLAY_URL) && (status === 404 || status === 403 || status === 502)) {
                try {
                    result = await playOnAvailableDevice(options, access_token)
                    setTimeout(() => window.dispatchEvent(new Event('aura-playback-changed')), 800)
                    return result
                } catch (e) {
                    return e
                }
            }
            return err
        }
        if (endpoint.startsWith(PLAY_URL)) setTimeout(() => window.dispatchEvent(new Event('aura-playback-changed')), 800)
        return result 
    }
    
    return request
}

export default putWithToken
