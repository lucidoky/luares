import { create } from 'zustand'
import { Track } from '../lib/youtube'
import { yt } from '../lib/ytplayer'
import { useLibrary } from './library'
export const hooks = { locked: () => false, jamNext: (_manual: boolean) => false, onSeek: () => {} }
type Repeat = 'off' | 'all' | 'one'
// IDs do YouTube têm 11 caracteres; faixas salvas antes da troca de catálogo (Audius) têm outro formato.
const VALID_ID = /^[\w-]{11}$/
const OLD_TRACK = 'Esta faixa foi salva antes da troca de catálogo e não pode ser tocada. Busque-a de novo.'
interface S { queue: Track[]; index: number; playing: boolean; time: number; duration: number; volume: number
  shuffle: boolean; repeat: Repeat; error: string | null; queueOpen: boolean; applyRemote: (t: Track, pos: number, playing: boolean) => void
  playAt: (i: number) => void; addNext: (t: Track) => void; addEnd: (t: Track) => void
  removeAt: (i: number) => void; move: (a: number, b: number) => void; clearQueue: () => void; toggleQueue: () => void
  play: (t: Track, q?: Track[]) => void; toggle: () => void; next: () => void; prev: () => void
  seek: (s: number) => void; setVolume: (v: number) => void; toggleShuffle: () => void; cycleRepeat: () => void }
export const usePlayer = create<S>((set, get) => {
  let cur: Track | null = null, acc = 0, last = 0
  const flush = () => { if (cur && acc >= 5) { const c = acc >= 30 || (cur.duration > 0 && acc >= cur.duration * 0.5); useLibrary.getState().addPlay({ id: crypto.randomUUID(), trackId: cur.id, title: cur.title, artist: cur.artist, cover: cur.cover, duration: cur.duration, listened: Math.round(acc), counted: c, at: Date.now() }) } acc = 0; last = 0 }
  window.addEventListener('beforeunload', flush)
  const load = (i: number) => {
    const t = get().queue[i]; if (!t) return
    flush(); cur = t
    set({ index: i, error: null, time: 0, duration: t.duration })
    if (!VALID_ID.test(t.id)) { yt.pause(); return set({ playing: false, error: OLD_TRACK }) }
    yt.load(t.id)
  }
  const step = (dir: 1 | -1, auto = false) => {
    const { queue, index, shuffle, repeat } = get(); if (!queue.length) return
    if (auto && repeat === 'one') return load(index)
    let n = index + dir
    if (shuffle && queue.length > 1) { do n = Math.floor(Math.random() * queue.length); while (n === index) }
    if (n >= queue.length) { if (repeat === 'all' || !auto) n = 0; else return set({ playing: false }) }
    if (n < 0) n = queue.length - 1
    load(n)
  }
  yt.on.state = s => {
    if (s === 1) set({ playing: true, error: null })
    else if (s === 2) set({ playing: false })
    else if (s === 0) { flush(); if (hooks.jamNext(false)) return; step(1, true) }
  }
  yt.on.tick = (ct, d, playing) => {
    if (playing) { const dt = ct - last; if (dt > 0 && dt < 2) acc += dt }
    last = ct
    const s = get(); const patch: Partial<S> = {}
    if (Math.abs(ct - s.time) > 0.01) patch.time = ct
    if (d > 0 && Math.abs(d - s.duration) > 0.5) patch.duration = d
    if (patch.time !== undefined || patch.duration !== undefined) set(patch)
  }
  yt.on.error = code => set({ playing: false, error: code === -1 ? 'Não foi possível carregar o player do YouTube. Verifique sua conexão.'
    : code === 101 || code === 150 ? 'O dono deste vídeo não permite tocar aqui. Tente a próxima.' : 'Esta faixa não está disponível. Tente a próxima.' })
  yt.on.blocked = () => set({ playing: false, error: 'O navegador bloqueou o som automático. Toque em reproduzir.' })
  return { queue: [], index: -1, playing: false, time: 0, duration: 0, volume: 0.8, shuffle: false, repeat: 'off', error: null, queueOpen: false,
    playAt: i => load(i), toggleQueue: () => set(s => ({ queueOpen: !s.queueOpen })),
    addNext: t => { const s = get(); if (!s.queue.length) return s.play(t); const q = [...s.queue]; q.splice(s.index + 1, 0, t); set({ queue: q }) },
    addEnd: t => { const s = get(); if (!s.queue.length) return s.play(t); set({ queue: [...s.queue, t] }) },
    removeAt: i => set(s => ({ queue: s.queue.filter((_, k) => k !== i), index: i < s.index ? s.index - 1 : s.index })),
    move: (a, b) => set(s => { const q = [...s.queue]; const [x] = q.splice(a, 1); q.splice(b, 0, x); let i = s.index; if (a === i) i = b; else if (a < i && b >= i) i--; else if (a > i && b <= i) i++; return { queue: q, index: i } }),
    clearQueue: () => set(s => ({ queue: s.queue[s.index] ? [s.queue[s.index]] : [], index: s.queue[s.index] ? 0 : -1 })),
    play: (t, q) => { if (hooks.locked()) return set({ error: 'Na Jam, quem controla escolhe a música. Use "Adicionar à Jam".' }); const queue = q ?? [t]; set({ queue }); load(Math.max(0, queue.findIndex(x => x.id === t.id))) },
    toggle: () => { if (!yt.hasVideo() || hooks.locked()) return; yt.paused() ? yt.play() : yt.pause() },
    next: () => { if (hooks.jamNext(true)) return; step(1) }, prev: () => { if (hooks.locked()) return; yt.time() > 3 ? (yt.seek(0), set({ time: 0 })) : step(-1) },
    seek: s => { if (hooks.locked()) return; yt.seek(s); set({ time: s }); hooks.onSeek() },
    applyRemote: (t, pos, pl) => {
      if (get().queue[get().index]?.id !== t.id) {
        flush(); cur = t; set({ queue: [t], index: 0, error: null, time: pos, duration: t.duration })
        if (!VALID_ID.test(t.id)) { yt.pause(); return set({ playing: false, error: OLD_TRACK }) }
        return yt.load(t.id, pos, pl)
      }
      if (Math.abs(yt.time() - pos) > 1.5) yt.seek(pos)
      if (pl && yt.paused()) yt.play(); if (!pl && !yt.paused()) yt.pause()
    },
    setVolume: v => { yt.setVolume(v); set({ volume: v }) },
    toggleShuffle: () => set(s => ({ shuffle: !s.shuffle })),
    cycleRepeat: () => set(s => ({ repeat: s.repeat === 'off' ? 'all' : s.repeat === 'all' ? 'one' : 'off' })) }
})
