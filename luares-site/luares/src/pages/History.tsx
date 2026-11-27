import { useLibrary, Play } from '../store/library'
import { usePlayer } from '../store/player'
const day = (t: number) => new Date(t).setHours(0, 0, 0, 0)
export default function HistoryPage() {
  const plays = useLibrary(s => s.plays); const play = usePlayer(s => s.play)
  const today = day(Date.now()); const D = 864e5
  const group = (p: Play) => { const d = day(p.at); return d === today ? 'Hoje' : d === today - D ? 'Ontem' : d > today - 7 * D ? 'Esta semana' : 'Semanas anteriores' }
  const groups = ['Hoje', 'Ontem', 'Esta semana', 'Semanas anteriores']
  const count = (id: string) => plays.filter(x => x.trackId === id && x.counted).length
  return (
    <div className="p-6 md:p-8"><h1 className="font-display text-3xl mb-5">Histórico</h1>
      {plays.length === 0 && <p className="text-sm text-mute">Nada por aqui ainda. Uma música entra no histórico depois de 5 segundos de escuta e conta como reprodução após 30 segundos (ou metade da faixa).</p>}
      {groups.map(g => { const l = plays.filter(p => group(p) === g); if (!l.length) return null
        return <section key={g} className="mb-6"><h2 className="font-display text-lg mb-2">{g}</h2><ul>{l.map(p => (
          <li key={p.id}><button onClick={() => play({ id: p.trackId, title: p.title, artist: p.artist, cover: p.cover, duration: p.duration })} className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-ink2">
            <span className="size-10 rounded bg-ink3 bg-cover shrink-0" style={{ backgroundImage: p.cover ? `url(${p.cover})` : undefined }} />
            <span className="flex-1 min-w-0"><span className="block truncate text-sm">{p.title}</span><span className="block truncate text-xs text-mute">{p.artist}</span></span>
            <span className="text-xs text-mute text-right">{new Date(p.at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}<br />{Math.floor(p.listened / 60)}:{String(p.listened % 60).padStart(2, '0')} ouvidos · {count(p.trackId)}x</span></button></li>))}</ul></section> })}
    </div>)
}
