import { useEffect, useState } from 'react'
import { trending, Track } from '../lib/youtube'
import { usePlayer } from '../store/player'
import Moon from '../components/Moon'
const greet = () => { const h = new Date().getHours(); return h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite' }
export default function Home() {
  const [tracks, setTracks] = useState<Track[] | null>(null); const [err, setErr] = useState('')
  const play = usePlayer(s => s.play)
  const load = () => { setErr(''); setTracks(null); trending().then(setTracks).catch(e => setErr(e.message)) }
  useEffect(load, [])
  return (
    <div className="p-6 md:p-8">
      <header className="flex items-center gap-4 mb-8">
        <span className="spin-slow text-white/80"><Moon size={44} /></span>
        <h1 className="font-display text-3xl md:text-4xl">{greet()}</h1>
      </header>
      <h2 className="font-display text-xl mb-4">Em alta no momento</h2>
      {err && <div className="rounded-xl bg-ink2 p-6 text-sm"><p>Não foi possível carregar as músicas ({err}). Verifique sua conexão.</p><button onClick={load} className="mt-3 rounded-full bg-white text-ink px-4 py-1.5 text-sm font-medium">Tentar de novo</button></div>}
      {!err && !tracks && <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4">{Array.from({ length: 10 }, (_, i) => <div key={i} className="aspect-[4/5] rounded-xl bg-ink2 animate-pulse" />)}</div>}
      {tracks && tracks.length === 0 && <p className="text-mute text-sm">Nenhuma música em alta agora.</p>}
      {tracks && <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4">
        {tracks.map(t => (
          <button key={t.id} onClick={() => play(t, tracks)} className="text-left rounded-xl bg-ink2 p-3 hover:bg-ink3 transition-colors">
            <div className="aspect-square rounded-lg bg-ink3 bg-cover mb-3" style={{ backgroundImage: t.cover ? `url(${t.cover})` : undefined }} />
            <p className="truncate text-sm font-medium">{t.title}</p><p className="truncate text-xs text-mute">{t.artist}</p>
          </button>))}
      </div>}
    </div>
  )
}
