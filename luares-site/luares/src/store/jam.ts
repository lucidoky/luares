import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import { Track } from '../lib/youtube'
import { usePlayer, hooks } from './player'
import { useAuth } from './auth'
export interface Room { id: string; code: string; name: string; host_id: string; is_public: boolean; guests_can_queue: boolean; host_only_control: boolean }
export interface Member { id: string; username: string; avatar: string }
export type QTrack = Track & { rowId: string; pos: number }
interface J { room: Room | null; members: Member[]; queue: QTrack[]; error: string; isHost: boolean; canControl: boolean
  create: (o: { name: string; isPublic: boolean; guestsQueue: boolean; hostOnly: boolean }) => Promise<void>; join: (code: string) => Promise<void>
  leave: () => Promise<void>; add: (t: Track) => Promise<void>; remove: (rowId: string) => Promise<void>; playNext: () => Promise<void> }
let ch: any = null, beat: any = null, unsub: (() => void) | null = null, applying = false
const AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const genCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => AL[b % 32]).join('')
export const useJam = create<J>((set, get) => {
  const send = () => { const s = usePlayer.getState(), t = s.queue[s.index]; if (ch && t) ch.send({ type: 'broadcast', event: 'state', payload: { track: t, position: s.time, playing: s.playing, sentAt: Date.now() } }) }
  const loadQueue = async () => { const r = get().room; if (!r || !supabase) return
    const { data } = await supabase.from('jam_queue').select('*').eq('room_id', r.id).order('position')
    set({ queue: (data ?? []).map((x: any) => ({ id: x.track_id, title: x.title, artist: x.artist, cover: x.cover ?? '', duration: x.duration ?? 0, rowId: x.id, pos: x.position })) }) }
  const cleanup = () => { clearInterval(beat); unsub?.(); unsub = null; if (ch) supabase?.removeChannel(ch); ch = null; set({ room: null, members: [], queue: [], isHost: false, canControl: false }) }
  const playNext = async () => { const first = get().queue[0]; if (!first || !supabase) return send()
    await supabase.from('jam_queue').delete().eq('id', first.rowId); set(s => ({ queue: s.queue.slice(1) }))
    usePlayer.getState().play({ id: first.id, title: first.title, artist: first.artist, cover: first.cover, duration: first.duration }) }
  const enter = async (room: Room) => {
    const { user, profile } = useAuth.getState(); if (!supabase || !user) return
    await supabase.from('jam_participants').upsert({ room_id: room.id, user_id: user.id }, { onConflict: 'room_id,user_id', ignoreDuplicates: true })
    const isHost = room.host_id === user.id; set({ room, isHost, canControl: isHost || !room.host_only_control, error: '' }); await loadQueue()
    ch = supabase.channel(`jam:${room.code}`, { config: { presence: { key: user.id } } })
    ch.on('presence', { event: 'sync' }, () => set({ members: Object.entries(ch.presenceState()).map(([id, m]: any) => ({ id, username: m[0]?.username ?? '?', avatar: m[0]?.avatar ?? '' })) }))
      .on('broadcast', { event: 'state' }, ({ payload: p }: any) => { applying = true; const lag = p.playing ? Math.min(5, Math.max(0, (Date.now() - p.sentAt) / 1000)) : 0
        usePlayer.getState().applyRemote(p.track, p.position + lag, p.playing); setTimeout(() => { applying = false }, 700) })
      .on('broadcast', { event: 'hello' }, () => { if (isHost) send() })
      .on('broadcast', { event: 'cmd' }, ({ payload }: any) => { if (isHost && payload.type === 'next') playNext() })
      .on('broadcast', { event: 'closed' }, () => { cleanup(); set({ error: 'O anfitrião encerrou a Jam.' }) })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'jam_queue', filter: `room_id=eq.${room.id}` }, () => loadQueue())
      .subscribe(async (st: string) => { if (st === 'SUBSCRIBED') { await ch.track({ username: profile?.username, avatar: profile?.avatar_url ?? '' }); ch.send({ type: 'broadcast', event: 'hello', payload: {} }) } })
    unsub = usePlayer.subscribe((s, p) => { if (applying || !get().canControl) return; if (s.queue[s.index]?.id !== p.queue[p.index]?.id || s.playing !== p.playing) setTimeout(send, 100) })
    if (isHost) beat = setInterval(send, 4000)
  }
  hooks.locked = () => !!get().room && !get().canControl
  hooks.onSeek = () => { if (get().room && get().canControl) setTimeout(send, 100) }
  hooks.jamNext = manual => { const { room, isHost, canControl } = get(); if (!room) return false
    if (isHost) playNext(); else if (canControl && manual) ch?.send({ type: 'broadcast', event: 'cmd', payload: { type: 'next' } }); return true }
  return { room: null, members: [], queue: [], error: '', isHost: false, canControl: false, playNext,
    create: async o => { const u = useAuth.getState().user; if (!supabase || !u) return; set({ error: '' })
      for (let i = 0; i < 3; i++) { const { data, error } = await supabase.from('jam_rooms').insert({ code: genCode(), name: o.name, host_id: u.id, is_public: o.isPublic, guests_can_queue: o.guestsQueue, host_only_control: o.hostOnly }).select().single()
        if (data) return enter(data as Room); if (error?.code !== '23505') return set({ error: 'Não foi possível criar a Jam. Tente de novo.' }) } },
    join: async code => { if (!supabase) return; set({ error: '' }); const { data } = await supabase.from('jam_rooms').select('*').eq('code', code.trim().toUpperCase()).maybeSingle()
      if (!data) return set({ error: 'Código não encontrado. Confira e tente de novo.' }); await enter(data as Room) },
    leave: async () => { const { room, isHost } = get(); const u = useAuth.getState().user; if (!room || !supabase || !u) return
      if (isHost) { await ch?.send({ type: 'broadcast', event: 'closed', payload: {} }); await supabase.from('jam_rooms').delete().eq('id', room.id) } else await supabase.from('jam_participants').delete().eq('room_id', room.id).eq('user_id', u.id)
      cleanup() },
    add: async t => { const { room, queue, isHost } = get(); const u = useAuth.getState().user; if (!room || !supabase || !u) return
      const { error } = await supabase.from('jam_queue').insert({ room_id: room.id, added_by: u.id, track_id: t.id, title: t.title, artist: t.artist, cover: t.cover, duration: Math.round(t.duration), position: (queue.at(-1)?.pos ?? 0) + 1 })
      if (error) return set({ error: 'Não foi possível adicionar. O anfitrião pode ter bloqueado a fila.' }); await loadQueue(); if (isHost && !usePlayer.getState().queue.length) await playNext() },
    remove: async id => { await supabase?.from('jam_queue').delete().eq('id', id); await loadQueue() } }
})
