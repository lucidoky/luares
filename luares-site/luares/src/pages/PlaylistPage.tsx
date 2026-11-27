import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Pencil, Play, Shuffle, Trash2, ListEnd } from 'lucide-react'
import { useLibrary } from '../store/library'
import { usePlayer } from '../store/player'
import PlaylistModal from '../components/PlaylistModal'
import TrackRow from '../components/TrackRow'
import { fmtDate, fmtDur } from '../lib/format'
export default function PlaylistPage() {
  const { id = '' } = useParams(); const nav = useNavigate(); const { playlists, updatePlaylist, deletePlaylist, removeFromPlaylist, moveInPlaylist } = useLibrary()
  const { play, addEnd } = usePlayer(); const [edit, setEdit] = useState(false); const [drag, setDrag] = useState<number | null>(null)
  const p = playlists.find(x => x.id === id)
  if (!p) return <p className="p-8 text-sm text-mute">Playlist não encontrada.</p>
  const total = p.tracks.reduce((a, t) => a + t.duration, 0); const btn = 'flex items-center gap-2 rounded-full bg-ink2 px-4 py-2 text-sm hover:bg-ink3'
  const start = (sh: boolean) => { if (!p.tracks.length) return; const l = sh ? [...p.tracks].sort(() => Math.random() - 0.5) : p.tracks; play(l[0], l) }
  return (
    <div className="p-6 md:p-8">
      <header className="flex items-end gap-5 mb-6"><div className="size-36 md:size-44 rounded-xl bg-ink3 bg-cover shrink-0" style={{ backgroundImage: p.tracks[0]?.cover ? `url(${p.tracks[0].cover})` : undefined }} />
        <div className="min-w-0"><p className="text-sm text-mute">Playlist</p><h1 className="font-display text-3xl md:text-5xl truncate">{p.name}</h1>
          {p.description && <p className="text-sm text-mute mt-1">{p.description}</p>}
          <p className="text-sm text-mute mt-1">{p.tracks.length} músicas, {fmtDur(total)} · criada em {fmtDate(p.createdAt)}</p></div></header>
      <div className="flex gap-2 flex-wrap mb-4">
        <button onClick={() => start(false)} className="flex items-center gap-2 rounded-full bg-white text-ink px-5 py-2 text-sm font-medium"><Play size={16} fill="currentColor" />Reproduzir</button>
        <button onClick={() => start(true)} className={btn}><Shuffle size={16} />Aleatório</button>
        <button onClick={() => p.tracks.forEach(addEnd)} className={btn}><ListEnd size={16} />Adicionar à fila</button>
        <button onClick={() => setEdit(true)} className={btn}><Pencil size={16} />Editar</button>
        <button onClick={() => { if (confirm(`Excluir a playlist "${p.name}"?`)) { deletePlaylist(p.id); nav('/library') } }} className={btn}><Trash2 size={16} />Excluir</button></div>
      {p.tracks.length === 0 ? <p className="text-sm text-mute">Playlist vazia. Use o botão + em qualquer música para adicioná-la aqui.</p>
        : <ul>{p.tracks.map((t, i) => <TrackRow key={t.id} t={t} list={p.tracks} n={i + 1} onRemove={() => removeFromPlaylist(p.id, i)}
          liProps={{ draggable: true, onDragStart: () => setDrag(i), onDragOver: e => e.preventDefault(), onDrop: () => { if (drag !== null && drag !== i) moveInPlaylist(p.id, drag, i); setDrag(null) } }} />)}</ul>}
      {edit && <PlaylistModal title="Editar playlist" initial={p} onClose={() => setEdit(false)} onSubmit={(n, d) => updatePlaylist(p.id, n, d)} />}
    </div>)
}
