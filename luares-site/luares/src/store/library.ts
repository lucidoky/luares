import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Track } from '../lib/youtube'
export interface Playlist { id: string; name: string; description: string; createdAt: number; tracks: Track[] }
export interface Play { id: string; trackId: string; title: string; artist: string; cover: string; duration: number; listened: number; counted: boolean; at: number }
interface L { liked: Track[]; history: string[]; playlists: Playlist[]; plays: Play[]
  toggleLike: (t: Track) => void; addHistory: (s: string) => void; removeHistory: (s: string) => void
  createPlaylist: (name: string, description: string) => string; updatePlaylist: (id: string, name: string, description: string) => void; deletePlaylist: (id: string) => void
  addToPlaylist: (id: string, t: Track) => void; removeFromPlaylist: (id: string, i: number) => void; moveInPlaylist: (id: string, a: number, b: number) => void; addPlay: (p: Play) => void }
// Salvo no navegador (localStorage). Na etapa de login, migra para o Supabase.
const upd = (s: L, id: string, f: (p: Playlist) => Playlist) => ({ playlists: s.playlists.map(p => (p.id === id ? f(p) : p)) })
export const useLibrary = create<L>()(persist((set) => ({ liked: [], history: [], playlists: [], plays: [],
  toggleLike: t => set(s => ({ liked: s.liked.some(x => x.id === t.id) ? s.liked.filter(x => x.id !== t.id) : [t, ...s.liked] })),
  addHistory: v => set(s => ({ history: [v, ...s.history.filter(h => h !== v)].slice(0, 10) })),
  removeHistory: v => set(s => ({ history: s.history.filter(h => h !== v) })),
  createPlaylist: (name, description) => { const id = crypto.randomUUID(); set(s => ({ playlists: [{ id, name, description, createdAt: Date.now(), tracks: [] }, ...s.playlists] })); return id },
  updatePlaylist: (id, name, description) => set(s => upd(s, id, p => ({ ...p, name, description }))),
  deletePlaylist: id => set(s => ({ playlists: s.playlists.filter(p => p.id !== id) })),
  addToPlaylist: (id, t) => set(s => upd(s, id, p => (p.tracks.some(x => x.id === t.id) ? p : { ...p, tracks: [...p.tracks, t] }))),
  removeFromPlaylist: (id, i) => set(s => upd(s, id, p => ({ ...p, tracks: p.tracks.filter((_, k) => k !== i) }))),
  moveInPlaylist: (id, a, b) => set(s => upd(s, id, p => { const t = [...p.tracks]; const [x] = t.splice(a, 1); t.splice(b, 0, x); return { ...p, tracks: t } })),
  addPlay: p => set(s => ({ plays: [p, ...s.plays].slice(0, 5000) })) }), { name: 'luares-library' }))
