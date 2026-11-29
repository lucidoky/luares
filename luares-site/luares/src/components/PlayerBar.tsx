import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1, Volume2, ListMusic, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { CSSProperties } from 'react'
import { useJam } from '../store/jam'
import { usePlayer } from '../store/player'
const fmt = (s: number) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00')
export default function PlayerBar() {
  const p = usePlayer(); const t = p.queue[p.index]
  const locked = useJam(j => !!j.room && !j.canControl)
  const btn = 'p-2 text-mute hover:text-white hover:scale-110 transition disabled:opacity-30 disabled:hover:scale-100'
  const pct = (v: number, m: number) => ({ '--p': `${m > 0 ? Math.min(100, (v / m) * 100) : 0}%` } as CSSProperties)
  return (
    <footer className="glass border-x-0 border-b-0 rounded-none px-4 py-3 grid grid-cols-[1fr_auto] md:grid-cols-[1fr_2fr_1fr] items-center gap-4">
      <div className="flex items-center gap-3 min-w-0">
        {t ? <>
          <div className={`size-12 rounded-lg bg-ink3 bg-cover shrink-0 ${p.playing ? 'shadow-[0_0_28px_rgba(150,160,255,.45)]' : ''}`} style={{ backgroundImage: t.cover ? `url(${t.cover})` : undefined }} />
          <div className="min-w-0"><p className="truncate text-sm font-medium">{t.title}</p><p className="truncate text-xs text-mute">{t.artist}</p></div>
        </> : <p className="text-sm text-mute">Escolha uma música para começar.</p>}
      </div>
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-1">
          <button className={`${btn} ${p.shuffle ? '!text-white' : ''}`} onClick={p.toggleShuffle} aria-label="Aleatório"><Shuffle size={18} /></button>
          <button className={btn} onClick={p.prev} disabled={!t || locked} aria-label="Anterior"><SkipBack size={20} /></button>
          <button onClick={p.toggle} disabled={!t || locked} aria-label={p.playing ? 'Pausar' : 'Reproduzir'} className="size-10 rounded-full bg-white text-ink grid place-items-center shadow-[0_0_22px_rgba(255,255,255,.28)] hover:scale-110 hover:shadow-[0_0_32px_rgba(255,255,255,.5)] active:scale-95 transition disabled:opacity-30 disabled:shadow-none disabled:hover:scale-100">
            {p.playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          </button>
          <button className={btn} onClick={p.next} disabled={!t || locked} aria-label="Próxima"><SkipForward size={20} /></button>
          <button className={`${btn} ${p.repeat !== 'off' ? '!text-white' : ''}`} onClick={p.cycleRepeat} aria-label="Repetir">{p.repeat === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}</button>
        </div>
        <div className="hidden md:flex items-center gap-2 w-full max-w-xl text-xs text-mute">
          <span className="w-9 text-right">{fmt(p.time)}</span>
          <input type="range" aria-label="Posição" min={0} max={p.duration || 0} step={1} value={p.time} style={pct(p.time, p.duration)} onChange={e => p.seek(+e.target.value)} className="flex-1" disabled={!t || locked} />
          <span className="w-9">{fmt(p.duration)}</span>
        </div>
        {p.error && <p role="alert" className="text-xs text-mute">{p.error}</p>}
      </div>
      <div className="hidden md:flex items-center justify-end gap-2 text-mute">
        <Link to="/jam" aria-label="Luares Jam" className="p-2 hover:text-white"><Users size={18} /></Link><button onClick={p.toggleQueue} aria-label="Fila" className={`p-2 hover:text-white ${p.queueOpen ? 'text-white' : ''}`}><ListMusic size={18} /></button><Volume2 size={18} /><input type="range" aria-label="Volume" min={0} max={1} step={0.01} value={p.volume} style={pct(p.volume, 1)} onChange={e => p.setVolume(+e.target.value)} className="w-28" />
      </div>
    </footer>
  )
}
