import { useState, HTMLAttributes } from 'react'
import { Heart, ListEnd, ListPlus, Plus, Users, X } from 'lucide-react'
import { Track } from '../lib/youtube'
import { usePlayer } from '../store/player'
import { useLibrary } from '../store/library'
import { useJam } from '../store/jam'
import PlaylistModal from './PlaylistModal'
export default function TrackRow({ t, list, n, onRemove, liProps }: { t: Track; list: Track[]; n: number; onRemove?: () => void; liProps?: HTMLAttributes<HTMLLIElement> }) {
  const { play, addNext, addEnd } = usePlayer(); const liked = useLibrary(s => s.liked.some(x => x.id === t.id)); const toggle = useLibrary(s => s.toggleLike)
  const [menu, setMenu] = useState(false); const [modal, setModal] = useState(false); const { playlists, addToPlaylist, createPlaylist } = useLibrary()
  const jam = useJam(); const canJam = !!jam.room && (jam.isHost || jam.room.guests_can_queue)
  const ic = 'p-2 text-mute hover:text-white'
  return (
    <li {...liProps} className="group relative flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-ink2">
      <span className="w-5 text-right text-xs text-mute">{n}</span>
      <button onClick={() => play(t, list)} className="flex flex-1 items-center gap-3 min-w-0 text-left">
        <span className="size-10 rounded bg-ink3 bg-cover shrink-0" style={{ backgroundImage: t.cover ? `url(${t.cover})` : undefined }} />
        <span className="min-w-0"><span className="block truncate text-sm">{t.title}</span><span className="block truncate text-xs text-mute">{t.artist}</span></span>
      </button>
      <button className={ic} onClick={() => addNext(t)} aria-label="Tocar a seguir" title="Tocar a seguir"><ListPlus size={18} /></button>
      <button className={ic} onClick={() => addEnd(t)} aria-label="Adicionar à fila" title="Adicionar à fila"><ListEnd size={18} /></button>
      <button className={ic} onClick={() => toggle(t)} aria-label={liked ? 'Remover curtida' : 'Curtir'}><Heart size={18} fill={liked ? 'currentColor' : 'none'} className={liked ? 'text-white' : ''} /></button>
      <button className={ic} onClick={() => setMenu(m => !m)} aria-label="Adicionar à playlist" title="Adicionar à playlist"><Plus size={18} /></button>
      {canJam && <button className={ic} onClick={() => jam.add(t)} aria-label="Adicionar à Jam" title="Adicionar à Jam"><Users size={18} /></button>}
      {onRemove && <button className={ic} onClick={onRemove} aria-label="Remover da playlist"><X size={18} /></button>}
      {menu && <div className="absolute right-2 top-full z-10 w-56 rounded-xl bg-ink3 p-1 shadow-xl">
        <button className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-ink" onClick={() => { setMenu(false); setModal(true) }}>Nova playlist</button>
        {playlists.map(p => <button key={p.id} className="w-full truncate rounded-lg px-3 py-2 text-left text-sm hover:bg-ink" onClick={() => { addToPlaylist(p.id, t); setMenu(false) }}>{p.name}</button>)}</div>}
      {modal && <PlaylistModal title="Nova playlist" onClose={() => setModal(false)} onSubmit={(n, d) => addToPlaylist(createPlaylist(n, d), t)} />}
    </li>
  )
}
