import axios from 'axios'

// Small helpers for calling Spotify with the logged-in user's token.
export function spotifyGet(url, token) {
    return axios.get(url, { headers: { Authorization: 'Bearer ' + token } })
        .then(res => res.data)
        .catch(() => null)
}

export function imageOf(item) {
    if (!item) return null
    const imgs = item.images || (item.album && item.album.images) || []
    return imgs.length ? imgs[0].url : null
}

export function linkOf(item) {
    if (!item) return '/'
    if (item.to) return item.to
    if (item.type === 'track' && item.album) return `/album/${item.album.id}?highlight=${item.id}`
    if (item.type === 'show') return `https://open.spotify.com/show/${item.id}`
    return `/${item.type}/${item.id}`
}

export function subtitleOf(item) {
    if (!item) return ''
    switch (item.type) {
        case 'playlist': return `Playlist • ${(item.owner && item.owner.display_name) || ''}`
        case 'album': return `Album • ${(item.artists || []).map(a => a.name).join(', ')}`
        case 'artist': return 'Artist'
        case 'show': return `Podcast • ${item.publisher || ''}`
        default: return item.description || ''
    }
}

// Pick a dark-ish colour from an image (used to tint cards). Falls back to AURA violet.
export function dominantColor(url) {
    return new Promise((resolve) => {
        const fallback = '#3b2a6b'
        if (!url) return resolve(fallback)
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
            try {
                const c = document.createElement('canvas')
                c.width = c.height = 16
                const ctx = c.getContext('2d')
                ctx.drawImage(img, 0, 0, 16, 16)
                const d = ctx.getImageData(0, 0, 16, 16).data
                let r = 0, g = 0, b = 0, n = 0
                for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++ }
                r /= n; g /= n; b /= n
                // darken so white text stays readable
                const max = Math.max(r, g, b, 1)
                const scale = Math.min(1, 150 / max)
                resolve(`rgb(${Math.round(r * scale)}, ${Math.round(g * scale)}, ${Math.round(b * scale)})`)
            } catch (e) { resolve(fallback) }
        }
        img.onerror = () => resolve(fallback)
        img.src = url
    })
}
