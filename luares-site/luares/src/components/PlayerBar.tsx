import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1, Volume2, ListMusic, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useJam } from '../store/jam'
import { usePlayer } from '../store/player'
const fmt = (s: number) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00')
export default function PlayerBar() {
  const p = usePlayer(); const t = p.queue[p.index]
  const locked = useJam(j => !!j.room && !j.canControl)
  const btn = 'p-2 text-mute hover:text-white disabled:opacity-30'
  return (
    <footer className="bg-ink2 border-t border-ink3 px-4 py-3 grid grid-cols-[1fr_auto] md:grid-cols-[1fr_2fr_1fr] items-center gap-4">
      <div className="flex items-center gap-3 min-w-0">
        {t ? <>
          <div className={`size-12 rounded-lg bg-ink3 bg-cover shrink-0 ${p.playing ? 'shadow-[0_0_24px_rgba(255,255,255,.12)]' : ''}`} style={{ backgroundImage: t.cover ? `url(${t.cover})` : undefined }} />
          <div className="min-w-0"><p className="truncate text-sm font-medium">{t.title}</p><p className="truncate text-xs text-mute">{t.artist}</p></div>
        </> : <p className="text-sm text-mute">Escolha uma música para começar.</p>}
      </div>
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-1">
          <button className={`${btn} ${p.shuffle ? '!text-white' : ''}`} onClick={p.toggleShuffle} aria-label="Aleatório"><Shuffle size={18} /></button>
          <button className={btn} onClick={p.prev} disabled={!t || locked} aria-label="Anterior"><SkipBack size={20} /></button>
          <button onClick={p.toggle} disabled={!t || locked} aria-label={p.playing ? 'Pausar' : 'Reproduzir'} className="size-10 rounded-full bg-white text-ink grid place-items-center disabled:opacity-30">
            {p.playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          </button>
          <button className={btn} onClick={p.next} disabled={!t || locked} aria-label="Próxima"><SkipForward size={20} /></button>
          <button className={`${btn} ${p.repeat !== 'off' ? '!text-white' : ''}`} onClick={p.cycleRepeat} aria-label="Repetir">{p.repeat === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}</button>
        </div>
        <div className="hidden md:flex items-center gap-2 w-full max-w-xl text-xs text-mute">
          <span className="w-9 text-right">{fmt(p.time)}</span>
          <input type="range" aria-label="Posição" min={0} max={p.duration || 0} step={1} value={p.time} onChange={e => p.seek(+e.target.value)} className="flex-1 accent-white" disabled={!t || locked} />
          <span className="w-9">{fmt(p.duration)}</span>
        </div>
        {p.error && <p role="alert" className="text-xs text-mute">{p.error}</p>}
      </div>
      <div className="hidden md:flex items-center justify-end gap-2 text-mute">
        <Link to="/jam" aria-label="Luares Jam" className="p-2 hover:text-white"><Users size={18} /></Link><button onClick={p.toggleQueue} aria-label="Fila" className={`p-2 hover:text-white ${p.queueOpen ? 'text-white' : ''}`}><ListMusic size={18} /></button><Volume2 size={18} /><input type="range" aria-label="Volume" min={0} max={1} step={0.01} value={p.volume} onChange={e => p.setVolume(+e.target.value)} className="w-28 accent-white" />
      </div>
    </footer>
  )
}
