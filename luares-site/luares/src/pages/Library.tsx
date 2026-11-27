import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LayoutGrid, List, Plus } from 'lucide-react'
import { useLibrary } from '../store/library'
import { usePlayer } from '../store/player'
import { Track } from '../lib/youtube'
import PlaylistModal from '../components/PlaylistModal'
import TrackRow from '../components/TrackRow'
import { fmtDate } from '../lib/format'
const tabs = ['Playlists', 'Músicas curtidas', 'Recentes'] as const
export default function LibraryPage() {
  const { playlists, liked, plays, createPlaylist } = useLibrary(); const [tab, setTab] = useState<typeof tabs[number]>('Playlists')
  const [sort, setSort] = useState<'date' | 'name' | 'recent'>('date'); const [grid, setGrid] = useState(true); const [modal, setModal] = useState(false)
  const lastPlayed = (p: { tracks: Track[] }) => Math.max(0, ...plays.filter(x => p.tracks.some(t => t.id === x.trackId)).map(x => x.at))
  const list = [...playlists].sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : sort === 'recent' ? lastPlayed(b) - lastPlayed(a) : b.createdAt - a.createdAt)
  const seen = new Set<string>(); const recent: Track[] = []
  for (const p of plays) if (!seen.has(p.trackId) && recent.length < 30) { seen.add(p.trackId); recent.push({ id: p.trackId, title: p.title, artist: p.artist, cover: p.cover, duration: p.duration }) }
  const sel = 'rounded-full bg-ink2 px-3 py-1.5 text-sm outline-none'
  return (
    <div className="p-6 md:p-8">
      <div className="flex items-center justify-between mb-5"><h1 className="font-display text-3xl">Minha biblioteca</h1>
        <button onClick={() => setModal(true)} className="flex items-center gap-2 rounded-full bg-white text-ink px-4 py-2 text-sm font-medium"><Plus size={16} />Nova playlist</button></div>
      <div className="flex gap-2 flex-wrap mb-5">{tabs.map(x => <button key={x} onClick={() => setTab(x)} className={`rounded-full px-4 py-1.5 text-sm ${tab === x ? 'bg-white text-ink' : 'bg-ink2 text-mute hover:text-white'}`}>{x}</button>)}</div>
      {tab === 'Playlists' && <>
        <div className="flex gap-2 mb-4"><select aria-label="Ordenar" value={sort} onChange={e => setSort(e.target.value as any)} className={sel}><option value="date">Data de criação</option><option value="name">Nome</option><option value="recent">Tocadas recentemente</option></select>
          <button onClick={() => setGrid(g => !g)} aria-label={grid ? 'Ver em lista' : 'Ver em grade'} className="p-2 text-mute hover:text-white">{grid ? <List size={18} /> : <LayoutGrid size={18} />}</button></div>
        {list.length === 0 ? <p className="text-sm text-mute">Você ainda não criou playlists. Use "Nova playlist" para começar.</p>
          : <div className={grid ? 'grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4' : 'space-y-1'}>{list.map(p => grid
            ? <Link key={p.id} to={`/playlist/${p.id}`} className="rounded-xl bg-ink2 p-3 hover:bg-ink3 block"><div className="aspect-square rounded-lg bg-ink3 bg-cover mb-3" style={{ backgroundImage: p.tracks[0]?.cover ? `url(${p.tracks[0].cover})` : undefined }} /><p className="truncate text-sm font-medium">{p.name}</p><p className="text-xs text-mute">{p.tracks.length} músicas</p></Link>
            : <Link key={p.id} to={`/playlist/${p.id}`} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-ink2"><span className="size-10 rounded bg-ink3 bg-cover" style={{ backgroundImage: p.tracks[0]?.cover ? `url(${p.tracks[0].cover})` : undefined }} /><span className="flex-1 truncate text-sm">{p.name}</span><span className="text-xs text-mute">{p.tracks.length} músicas · {fmtDate(p.createdAt)}</span></Link>)}</div>}</>}
      {tab === 'Músicas curtidas' && (liked.length ? <ul>{liked.map((t, i) => <TrackRow key={t.id} t={t} list={liked} n={i + 1} />)}</ul> : <p className="text-sm text-mute">Nenhuma música curtida ainda.</p>)}
      {tab === 'Recentes' && (recent.length ? <ul>{recent.map((t, i) => <TrackRow key={t.id} t={t} list={recent} n={i + 1} />)}</ul> : <p className="text-sm text-mute">Ouça algo para ver suas músicas recentes aqui.</p>)}
      {modal && <PlaylistModal title="Nova playlist" onClose={() => setModal(false)} onSubmit={(n, d) => createPlaylist(n, d)} />}
    </div>)
}
