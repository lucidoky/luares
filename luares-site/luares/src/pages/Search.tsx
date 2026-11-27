import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { searchTracks, searchArtists, searchCollections, Track, Artist, Collection } from '../lib/youtube'
import { useLibrary } from '../store/library'
import TrackRow from '../components/TrackRow'
const tabs = ['Tudo', 'Músicas', 'Artistas', 'Álbuns', 'Playlists'] as const
export default function Search() {
  const [text, setText] = useState(''); const [tab, setTab] = useState<typeof tabs[number]>('Tudo')
  const [r, setR] = useState<{ t: Track[]; a: Artist[]; c: Collection[] } | null>(null); const [loading, setLoading] = useState(false); const [err, setErr] = useState('')
  const { history, addHistory, removeHistory } = useLibrary()
  useEffect(() => {
    const term = text.trim(); if (term.length < 2) { setR(null); setErr(''); return }
    setLoading(true); setErr('')
    const id = setTimeout(async () => {
      const [t, a, c] = await Promise.allSettled([searchTracks(term), searchArtists(term), searchCollections(term)])
      if (t.status === 'rejected' && a.status === 'rejected' && c.status === 'rejected') setErr('Não foi possível buscar agora. Tente de novo em instantes.')
      setR({ t: t.status === 'fulfilled' ? t.value : [], a: a.status === 'fulfilled' ? a.value : [], c: c.status === 'fulfilled' ? c.value : [] }); setLoading(false)
    }, 400)
    return () => clearTimeout(id)
  }, [text])
  const show = (k: string) => tab === 'Tudo' || tab === k
  const empty = r && !r.t.length && !r.a.length && !r.c.length
  const Card = ({ to, img, title, sub, round }: { to: string; img: string; title: string; sub: string; round?: boolean }) => (
    <Link to={to} onClick={() => addHistory(text.trim())} className="rounded-xl bg-ink2 p-3 hover:bg-ink3 transition-colors block">
      <div className={`aspect-square bg-ink3 bg-cover mb-3 ${round ? 'rounded-full' : 'rounded-lg'}`} style={{ backgroundImage: img ? `url(${img})` : undefined }} />
      <p className="truncate text-sm font-medium">{title}</p><p className="truncate text-xs text-mute">{sub}</p></Link>)
  const grid = 'grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4'
  return (
    <div className="p-6 md:p-8">
      <input autoFocus value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && text.trim().length > 1 && addHistory(text.trim())}
        placeholder="Músicas, artistas, álbuns ou playlists" aria-label="Pesquisar" className="w-full max-w-xl rounded-full bg-ink2 border border-ink3 px-5 py-3 text-sm outline-none focus:border-white" />
      {!text.trim() && (history.length ? <div className="mt-6"><h2 className="font-display text-lg mb-2">Pesquisas recentes</h2>
        {history.map(h => <div key={h} className="flex items-center max-w-xl"><button className="flex-1 text-left py-2 text-sm text-mute hover:text-white" onClick={() => setText(h)}>{h}</button>
          <button onClick={() => removeHistory(h)} aria-label={`Remover ${h}`} className="p-2 text-mute hover:text-white"><X size={14} /></button></div>)}</div>
        : <p className="mt-6 text-sm text-mute">Digite pelo menos duas letras para buscar.</p>)}
      {text.trim().length > 1 && <div className="flex gap-2 mt-5 flex-wrap">{tabs.map(x => <button key={x} onClick={() => setTab(x)} className={`rounded-full px-4 py-1.5 text-sm ${tab === x ? 'bg-white text-ink' : 'bg-ink2 text-mute hover:text-white'}`}>{x}</button>)}</div>}
      {loading && <div className="mt-8"><div className="moon-load" role="status" aria-label="Buscando" /></div>}
      {err && <p role="alert" className="mt-6 text-sm">{err}</p>}
      {!loading && empty && !err && <p className="mt-8 text-sm text-mute">Nada encontrado para "{text.trim()}". Tente outro nome.</p>}
      {!loading && r && <div className="mt-6 space-y-8">
        {show('Músicas') && r.t.length > 0 && <section><h2 className="font-display text-lg mb-2">Músicas</h2><ul>{(tab === 'Tudo' ? r.t.slice(0, 6) : r.t).map((t, i) => <TrackRow key={t.id} t={t} list={r.t} n={i + 1} />)}</ul></section>}
        {show('Artistas') && r.a.length > 0 && <section><h2 className="font-display text-lg mb-2">Artistas</h2><div className={grid}>{r.a.map(a => <Card key={a.id} round to={`/artist/${a.id}`} img={a.avatar} title={a.name} sub="Canal" />)}</div></section>}
        {show('Álbuns') && r.c.some(c => c.isAlbum) && <section><h2 className="font-display text-lg mb-2">Álbuns</h2><div className={grid}>{r.c.filter(c => c.isAlbum).map(c => <Card key={c.id} to={`/collection/${c.id}`} img={c.cover} title={c.name} sub={c.owner} />)}</div></section>}
        {show('Playlists') && r.c.some(c => !c.isAlbum) && <section><h2 className="font-display text-lg mb-2">Playlists</h2><div className={grid}>{r.c.filter(c => !c.isAlbum).map(c => <Card key={c.id} to={`/collection/${c.id}`} img={c.cover} title={c.name} sub={c.owner} />)}</div></section>}
      </div>}
    </div>
  )
}
