// AURA's own browse tiles. Spotify retired its browse-categories endpoint for
// small apps, so each tile opens a page built from a normal search.
const GENRES = [
    ['pop', 'Pop'], ['hip-hop', 'Hip-Hop'], ['rnb', 'R&B'], ['rock', 'Rock'],
    ['dance', 'Dance & Electronic'], ['chill', 'Chill'], ['workout', 'Workout'],
    ['focus', 'Focus'], ['sleep', 'Sleep'], ['party', 'Party'], ['indie', 'Indie'],
    ['latin', 'Latin'], ['afro', 'Afrobeats'], ['kpop', 'K-Pop'], ['jazz', 'Jazz'],
    ['classical', 'Classical'], ['country', 'Country'], ['metal', 'Metal'],
    ['soul', 'Soul & Funk'], ['reggae', 'Reggae'], ['lofi', 'Lo-fi'],
    ['throwback', 'Throwback'], ['love', 'Love'], ['sad', 'Sad songs'],
    ['swedish', 'Swedish'], ['gaming', 'Gaming'], ['acoustic', 'Acoustic'], ['podcasts', 'Podcasts'],
].map(([id, name]) => ({ id, name }))

export function genreById(id) {
    return GENRES.find(g => g.id === id) || { id, name: decodeURIComponent(id || '').replace(/-/g, ' ') }
}

export default GENRES
