import { Heart, Play } from 'lucide-react'
import { useLibrary } from '../store/library'
import { usePlayer } from '../store/player'
import TrackRow from '../components/TrackRow'
export default function Liked() {
  const liked = useLibrary(s => s.liked); const play = usePlayer(s => s.play)
  return (
    <div className="p-6 md:p-8"><h1 className="font-display text-3xl mb-1">Músicas curtidas</h1><p className="text-sm text-mute mb-5">{liked.length} músicas</p>
      {liked.length === 0 ? <div className="text-sm text-mute"><Heart className="mb-2" />Toque no coração de uma música para guardá-la aqui.</div> : <>
        <button onClick={() => play(liked[0], liked)} className="mb-4 flex items-center gap-2 rounded-full bg-white text-ink px-5 py-2 text-sm font-medium"><Play size={16} fill="currentColor" />Reproduzir</button>
        <ul>{liked.map((t, i) => <TrackRow key={t.id} t={t} list={liked} n={i + 1} />)}</ul></>}
    </div>)
}
