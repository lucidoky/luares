import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Play, Shuffle } from 'lucide-react'
import { artistTracks, collectionTracks, getArtist, getCollection, Track } from '../lib/youtube'
import { usePlayer } from '../store/player'
import TrackRow from '../components/TrackRow'
export default function TrackListPage({ kind }: { kind: 'artist' | 'collection' }) {
  const { id = '' } = useParams(); const { play, addEnd } = usePlayer()
  const [head, setHead] = useState<{ title: string; sub: string; img: string } | null>(null); const [tracks, setTracks] = useState<Track[] | null>(null); const [err, setErr] = useState('')
  useEffect(() => {
    setHead(null); setTracks(null); setErr('')
    const run = kind === 'artist'
      ? Promise.all([getArtist(id).then(a => ({ title: a.name, sub: 'Artista', img: a.avatar })), artistTracks(id)])
      : Promise.all([getCollection(id).then(c => ({ title: c.name, sub: `${c.isAlbum ? 'Álbum' : 'Playlist'} de ${c.owner}`, img: c.cover })), collectionTracks(id)])
    run.then(([h, t]) => { setHead(h); setTracks(t) }).catch(e => setErr(e.message))
  }, [id, kind])
  const start = (shuffle: boolean) => { if (!tracks?.length) return; const l = shuffle ? [...tracks].sort(() => Math.random() - 0.5) : tracks; play(l[0], l) }
  if (err) return <p role="alert" className="p-8 text-sm">Não foi possível carregar esta página ({err}).</p>
  if (!head || !tracks) return <div className="p-8"><div className="moon-load" role="status" aria-label="Carregando" /></div>
  return (
    <div className="p-6 md:p-8">
      <header className="flex items-end gap-5 mb-6">
        <div className={`size-36 md:size-44 bg-ink3 bg-cover shrink-0 ${kind === 'artist' ? 'rounded-full' : 'rounded-xl'}`} style={{ backgroundImage: head.img ? `url(${head.img})` : undefined }} />
        <div className="min-w-0"><p className="text-sm text-mute">{head.sub}</p><h1 className="font-display text-3xl md:text-5xl truncate">{head.title}</h1>
          <p className="text-sm text-mute mt-1">{tracks.length} músicas</p></div>
      </header>
      <div className="flex gap-3 mb-4"><button onClick={() => start(false)} className="flex items-center gap-2 rounded-full bg-white text-ink px-5 py-2 text-sm font-medium"><Play size={16} fill="currentColor" />Reproduzir</button>
        <button onClick={() => start(true)} className="flex items-center gap-2 rounded-full bg-ink2 px-5 py-2 text-sm"><Shuffle size={16} />Aleatório</button>
        <button onClick={() => tracks.forEach(addEnd)} className="flex items-center gap-2 rounded-full bg-ink2 px-5 py-2 text-sm">Adicionar à fila</button></div>
      {tracks.length === 0 ? <p className="text-sm text-mute">Nenhuma música disponível aqui.</p> : <ul>{tracks.map((t, i) => <TrackRow key={t.id} t={t} list={tracks} n={i + 1} />)}</ul>}
    </div>
  )
}
