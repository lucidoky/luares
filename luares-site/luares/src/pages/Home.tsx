import { useEffect, useState } from 'react'
import { Play, Shuffle } from 'lucide-react'
import { trending, Track } from '../lib/youtube'
import { usePlayer } from '../store/player'
const bg = (c: string) => (c ? { backgroundImage: `url(${c})` } : undefined)
export default function Home() {
  const [tracks, setTracks] = useState<Track[] | null>(null); const [err, setErr] = useState('')
  const play = usePlayer(s => s.play); const curId = usePlayer(s => s.queue[s.index]?.id); const playing = usePlayer(s => s.playing)
  const load = () => { setErr(''); setTracks(null); trending().then(setTracks).catch(e => setErr(e.message)) }
  useEffect(load, [])
  const hero = tracks?.[0]; const rest = tracks?.slice(1) ?? []
  const shuffleAll = () => { if (!tracks?.length) return; usePlayer.setState({ shuffle: true }); play(tracks[Math.floor(Math.random() * tracks.length)], tracks) }
  return (
    <div className="p-5 md:p-10 max-w-[1400px] mx-auto">
      {err && <div className="glass rounded-2xl p-6 text-sm"><p>Não foi possível carregar as músicas ({err}).</p><button onClick={load} className="mt-3 rounded-full bg-white text-ink px-4 py-1.5 text-sm font-medium hover:scale-105 transition-transform">Tentar de novo</button></div>}

      {!err && !tracks && <>
        <div className="shimmer rounded-3xl h-[300px] md:h-[360px] mb-10" />
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4">{Array.from({ length: 10 }, (_, i) => <div key={i} className="shimmer rounded-2xl aspect-[4/5]" />)}</div>
      </>}

      {hero && <section className="rise relative overflow-hidden rounded-3xl mb-12 border border-white/[0.06]">
        <div className="absolute inset-0 bg-cover bg-center scale-125 blur-3xl opacity-50" style={bg(hero.cover)} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/30 to-ink/10" />
        <div className="relative flex flex-col md:flex-row items-center md:items-end gap-6 md:gap-10 p-6 md:p-10">
          <button onClick={() => play(hero, tracks!)} aria-label={`Tocar ${hero.title}`} className="group relative shrink-0 size-44 md:size-60 rounded-2xl bg-cover bg-center shadow-[0_24px_60px_-12px_rgba(0,0,0,.8),0_0_70px_-10px_rgba(150,160,255,.55)] transition-transform duration-500 hover:scale-[1.04] hover:-rotate-1" style={bg(hero.cover)}>
            <span className="absolute inset-0 rounded-2xl grid place-items-center bg-black/0 group-hover:bg-black/35 transition-colors"><span className="size-14 rounded-full bg-white text-ink grid place-items-center opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300"><Play size={24} fill="currentColor" /></span></span>
          </button>
          <div className="min-w-0 text-center md:text-left">
            <span className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs tracking-wide"><span className="size-1.5 rounded-full bg-white shadow-[0_0_8px_#fff] animate-pulse" />Em alta agora</span>
            <h1 className="font-display text-3xl md:text-5xl mt-3 leading-tight line-clamp-2">{hero.title}</h1>
            <p className="text-mute mt-2 truncate">{hero.artist}</p>
            <div className="mt-6 flex flex-wrap justify-center md:justify-start gap-3">
              <button onClick={() => play(hero, tracks!)} className="inline-flex items-center gap-2 rounded-full bg-white text-ink px-6 py-2.5 text-sm font-semibold shadow-[0_0_30px_rgba(255,255,255,.3)] hover:scale-105 hover:shadow-[0_0_40px_rgba(255,255,255,.5)] transition-all"><Play size={16} fill="currentColor" />Ouvir agora</button>
              <button onClick={shuffleAll} className="inline-flex items-center gap-2 rounded-full glass px-6 py-2.5 text-sm font-medium hover:bg-white/10 hover:scale-105 transition-all"><Shuffle size={16} />Aleatório</button>
            </div>
          </div>
        </div>
      </section>}

      {tracks && tracks.length === 0 && <p className="text-mute text-sm">Nenhuma música em alta agora.</p>}

      {rest.length > 0 && <section>
        <div className="flex items-end justify-between mb-5"><h2 className="font-display text-2xl">Em alta no momento</h2><span className="text-xs text-mute">{rest.length} músicas</span></div>
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {rest.map((t, i) => { const on = t.id === curId
            return <button key={t.id} onClick={() => play(t, tracks!)} style={{ animationDelay: `${Math.min(i, 14) * 45}ms` }} className="card rise group text-left rounded-2xl p-3">
              <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-ink3">
                <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110" style={bg(t.cover)} />
                <span className="absolute left-2 top-2 rounded-md bg-black/55 backdrop-blur px-1.5 py-0.5 text-[11px] font-semibold tabular-nums">{on && playing ? <span className="eq"><i /><i /><i /></span> : i + 2}</span>
                <span className="absolute right-2 bottom-2 size-11 rounded-full bg-white text-ink grid place-items-center shadow-[0_8px_24px_rgba(0,0,0,.55)] opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-300"><Play size={18} fill="currentColor" /></span>
              </div>
              <p className={`truncate text-sm font-medium ${on ? 'text-white' : ''}`}>{t.title}</p><p className="truncate text-xs text-mute mt-0.5">{t.artist}</p>
            </button>})}
        </div>
      </section>}
    </div>
  )
}
