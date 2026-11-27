// Catálogo via YouTube Data API v3 (a reprodução é feita pela IFrame Player API, em ytplayer.ts).
const BASE = 'https://www.googleapis.com/youtube/v3'
const KEY = import.meta.env.VITE_YOUTUBE_API_KEY as string | undefined
const REGION = (import.meta.env.VITE_YOUTUBE_REGION as string) || 'BR'
export interface Track { id: string; title: string; artist: string; cover: string; duration: number }
export interface Artist { id: string; name: string; handle: string; avatar: string }
export interface Collection { id: string; name: string; owner: string; cover: string; isAlbum: boolean }

const decode = (s: string) => { const t = document.createElement('textarea'); t.innerHTML = s ?? ''; return t.value }
const thumb = (s: any): string => s?.thumbnails?.maxres?.url ?? s?.thumbnails?.high?.url ?? s?.thumbnails?.medium?.url ?? s?.thumbnails?.default?.url ?? ''
const cleanArtist = (s: string) => decode(s ?? '').replace(/\s*-\s*Topic$/i, '') || 'Artista desconhecido'
const seconds = (iso: string) => { const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso ?? ''); return m ? (+(m[1] ?? 0)) * 3600 + (+(m[2] ?? 0)) * 60 + +(m[3] ?? 0) : 0 }

async function get(path: string, params: Record<string, string | number | boolean>) {
  if (!KEY) throw new Error('Falta a chave da API do YouTube (VITE_YOUTUBE_API_KEY no .env)')
  const u = new URL(`${BASE}/${path}`)
  Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, String(v)))
  u.searchParams.set('key', KEY)
  const r = await fetch(u)
  if (!r.ok) {
    const reason = (await r.json().catch(() => null))?.error?.errors?.[0]?.reason
    if (reason === 'quotaExceeded' || reason === 'dailyLimitExceeded') throw new Error('O limite diário de consultas do YouTube acabou. Tente amanhã.')
    if (reason === 'keyInvalid' || reason === 'ipRefererBlocked') throw new Error('A chave da API do YouTube é inválida ou está bloqueada para este endereço')
    throw new Error(`YouTube respondeu ${r.status}`)
  }
  return r.json()
}

// Só entram faixas que podem ser incorporadas e que não são transmissões ao vivo.
function mapVideo(v: any): Track | null {
  if (v?.status?.embeddable === false || v?.snippet?.liveBroadcastContent !== 'none') return null
  const duration = seconds(v.contentDetails?.duration)
  if (!duration) return null
  return { id: v.id, title: decode(v.snippet.title), artist: cleanArtist(v.snippet.channelTitle), cover: thumb(v.snippet), duration }
}
async function hydrate(ids: string[]): Promise<Track[]> {
  const uniq = [...new Set(ids)].slice(0, 50); if (!uniq.length) return []
  const d = await get('videos', { part: 'snippet,contentDetails,status', id: uniq.join(','), maxResults: 50 })
  const byId = new Map<string, Track>(); (d.items ?? []).forEach((v: any) => { const t = mapVideo(v); if (t) byId.set(t.id, t) })
  return uniq.map(id => byId.get(id)).filter(Boolean) as Track[]
}
async function playlistTracks(playlistId: string, max = 50): Promise<Track[]> {
  const d = await get('playlistItems', { part: 'contentDetails', playlistId, maxResults: max })
  return hydrate((d.items ?? []).map((i: any) => i.contentDetails?.videoId).filter(Boolean))
}

export const trending = async (): Promise<Track[]> => {
  const d = await get('videos', { part: 'snippet,contentDetails,status', chart: 'mostPopular', videoCategoryId: 10, regionCode: REGION, maxResults: 25 })
  return (d.items ?? []).map(mapVideo).filter(Boolean) as Track[]
}

// Cada busca custa 100 unidades da cota diária (10.000 por padrão); por isso os resultados ficam em cache.
const cache = new Map<string, Promise<any>>()
const cached = <T,>(k: string, f: () => Promise<T>): Promise<T> => {
  if (!cache.has(k)) { cache.set(k, f()); if (cache.size > 40) cache.delete(cache.keys().next().value as string) }
  return (cache.get(k) as Promise<T>).catch(e => { cache.delete(k); throw e })
}
const otherSearch = (s: string) => cached(`o:${s}`, async () => (await get('search', { part: 'snippet', type: 'channel,playlist', q: s, maxResults: 20 })).items ?? [])
export const searchTracks = (s: string) => cached(`t:${s}`, async () => {
  const d = await get('search', { part: 'id', type: 'video', videoCategoryId: 10, videoEmbeddable: true, q: s, maxResults: 20 })
  return hydrate((d.items ?? []).map((i: any) => i.id?.videoId).filter(Boolean))
})
export const searchArtists = async (s: string): Promise<Artist[]> => (await otherSearch(s)).filter((i: any) => i.id?.kind === 'youtube#channel')
  .map((i: any) => ({ id: i.id.channelId, name: cleanArtist(i.snippet.title), handle: '', avatar: thumb(i.snippet) }))
const isAlbum = (title: string) => /^(album|álbum)\s*[-–:]/i.test(title)
export const searchCollections = async (s: string): Promise<Collection[]> => (await otherSearch(s)).filter((i: any) => i.id?.kind === 'youtube#playlist')
  .map((i: any) => { const name = decode(i.snippet.title); return { id: i.id.playlistId, name, owner: cleanArtist(i.snippet.channelTitle), cover: thumb(i.snippet), isAlbum: isAlbum(name) } })

export const getArtist = async (id: string): Promise<Artist> => {
  const c = (await get('channels', { part: 'snippet', id })).items?.[0]; if (!c) throw new Error('Canal não encontrado')
  return { id, name: cleanArtist(c.snippet.title), handle: '', avatar: thumb(c.snippet) }
}
// Todo canal tem uma playlist de envios: o ID dela é o do canal trocando "UC" por "UU".
export const artistTracks = (id: string) => playlistTracks(id.startsWith('UC') ? 'UU' + id.slice(2) : id)
export const getCollection = async (id: string): Promise<Collection> => {
  const p = (await get('playlists', { part: 'snippet', id })).items?.[0]; if (!p) throw new Error('Playlist não encontrada')
  const name = decode(p.snippet.title); return { id, name, owner: cleanArtist(p.snippet.channelTitle), cover: thumb(p.snippet), isAlbum: isAlbum(name) }
}
export const collectionTracks = (id: string) => playlistTracks(id)
