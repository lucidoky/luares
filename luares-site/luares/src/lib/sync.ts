import { supabase } from './supabase'
import { useLibrary, Playlist, Play } from '../store/library'
import { Track } from './youtube'
const tr = (r: any): Track => ({ id: r.track_id, title: r.title, artist: r.artist, cover: r.cover ?? '', duration: r.duration ?? 0 })
let uid: string | null = null, unsub: (() => void) | null = null, timer: any, running = false, again = false
let prevLiked = new Set<string>(), prevPl = new Map<string, string>(), synced = new Set<string>()
const ok = async (q: PromiseLike<{ error: any }>) => { const r = await q; if (r.error) throw r.error }
async function push() {
  const sb = supabase; if (!sb || !uid) return; if (running) { again = true; return }; running = true
  try {
    const s = useLibrary.getState(); const ids = new Set(s.liked.map(t => t.id)); const rm = [...prevLiked].filter(i => !ids.has(i))
    if (rm.length) await ok(sb.from('liked_tracks').delete().eq('user_id', uid).in('track_id', rm))
    const add = s.liked.filter(t => !prevLiked.has(t.id))
    if (add.length) await ok(sb.from('liked_tracks').upsert(add.map((t, i) => ({ user_id: uid, track_id: t.id, title: t.title, artist: t.artist, cover: t.cover, duration: Math.round(t.duration), liked_at: new Date(Date.now() - i).toISOString() }))))
    prevLiked = ids
    const cur = new Map(s.playlists.map(p => [p.id, JSON.stringify(p)]))
    for (const id of prevPl.keys()) if (!cur.has(id)) await ok(sb.from('playlists').delete().eq('id', id))
    for (const p of s.playlists) { if (prevPl.get(p.id) === cur.get(p.id)) continue
      await ok(sb.from('playlists').upsert({ id: p.id, owner_id: uid, name: p.name, description: p.description, created_at: new Date(p.createdAt).toISOString() }))
      await ok(sb.from('playlist_tracks').delete().eq('playlist_id', p.id))
      if (p.tracks.length) await ok(sb.from('playlist_tracks').insert(p.tracks.map((t, i) => ({ playlist_id: p.id, track_id: t.id, title: t.title, artist: t.artist, cover: t.cover, duration: Math.round(t.duration), position: i })))) }
    prevPl = cur
    const fresh = s.plays.filter(p => !synced.has(p.id))
    for (let i = 0; i < fresh.length; i += 200) await ok(sb.from('play_history').upsert(fresh.slice(i, i + 200).map(p => ({ id: p.id, user_id: uid, track_id: p.trackId, title: p.title, artist: p.artist, cover: p.cover, duration: Math.round(p.duration), listened_seconds: p.listened, counted: p.counted, played_at: new Date(p.at).toISOString() }))))
    fresh.forEach(p => synced.add(p.id))
  } catch (e) { console.warn('Luares: falha ao sincronizar, nova tentativa na próxima alteração.', e) }
  running = false; if (again) { again = false; schedule() }
}
const schedule = () => { clearTimeout(timer); timer = setTimeout(push, 1500) }
export async function startSync(id: string) {
  const sb = supabase; if (!sb) return; stopSync(); uid = id
  const [l, p, pt, h] = await Promise.all([sb.from('liked_tracks').select('*').eq('user_id', id).order('liked_at', { ascending: false }), sb.from('playlists').select('*').eq('owner_id', id),
    sb.from('playlist_tracks').select('*').order('position'), sb.from('play_history').select('*').eq('user_id', id).order('played_at', { ascending: false }).limit(5000)])
  if (l.error || p.error || pt.error || h.error) { console.warn('Luares: não foi possível ler os dados da conta.'); return }
  const local = useLibrary.getState(); const empty = !l.data!.length && !p.data!.length && !h.data!.length
  if (!(empty && (local.liked.length || local.playlists.length || local.plays.length))) {
    const playlists: Playlist[] = p.data!.map((r: any) => ({ id: r.id, name: r.name, description: r.description ?? '', createdAt: new Date(r.created_at).getTime(), tracks: pt.data!.filter((t: any) => t.playlist_id === r.id).map(tr) }))
    const plays: Play[] = h.data!.map((r: any) => ({ id: r.id, trackId: r.track_id, title: r.title, artist: r.artist, cover: r.cover ?? '', duration: r.duration ?? 0, listened: r.listened_seconds, counted: r.counted, at: new Date(r.played_at).getTime() }))
    prevLiked = new Set(l.data!.map((r: any) => r.track_id)); prevPl = new Map(playlists.map(x => [x.id, JSON.stringify(x)])); synced = new Set(plays.map(x => x.id))
    useLibrary.setState({ liked: l.data!.map(tr), playlists, plays })
  }
  unsub = useLibrary.subscribe(schedule); schedule()
}
export function stopSync() { unsub?.(); unsub = null; uid = null; clearTimeout(timer); prevLiked = new Set(); prevPl = new Map(); synced = new Set()
  useLibrary.setState({ liked: [], playlists: [], plays: [] }) }
