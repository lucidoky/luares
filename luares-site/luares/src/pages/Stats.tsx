import { useLibrary } from '../store/library'
import { fmtDur } from '../lib/format'
const wd = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
function top(plays: { key: string; label: string; sub: string; listened: number; counted: boolean }[]) {
  const m = new Map<string, { label: string; sub: string; n: number; s: number }>()
  for (const p of plays) { const e = m.get(p.key) ?? { label: p.label, sub: p.sub, n: 0, s: 0 }; e.s += p.listened; if (p.counted) e.n++; m.set(p.key, e) }
  return [...m.values()].filter(e => e.n > 0).sort((a, b) => b.n - a.n || b.s - a.s).slice(0, 10)
}
function Bars({ data, labels }: { data: number[]; labels: string[] }) {
  const max = Math.max(1, ...data)
  return <div className="flex items-end gap-1 h-28">{data.map((v, i) => <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1 h-full"><div className="w-full rounded-sm bg-white/80" style={{ height: `${(v / max) * 100}%`, minHeight: v ? 2 : 0 }} title={fmtDur(v)} /><span className="text-[10px] text-mute">{labels[i]}</span></div>)}</div>
}
export default function Stats() {
  const plays = useLibrary(s => s.plays)
  if (!plays.length) return <div className="p-8"><h1 className="font-display text-3xl mb-3">Minha Lua</h1><p className="text-sm text-mute">Suas estatísticas aparecem depois que você ouvir algumas músicas. Elas são calculadas só com o que você realmente escutou.</p></div>
  const now = new Date(); const t0 = new Date(now).setHours(0, 0, 0, 0)
  const sum = (since: number) => plays.filter(p => p.at >= since).reduce((a, p) => a + p.listened, 0)
  const total = sum(0); const counted = plays.filter(p => p.counted)
  const tracks = top(plays.map(p => ({ key: p.trackId, label: p.title, sub: p.artist, listened: p.listened, counted: p.counted })))
  const artists = top(plays.map(p => ({ key: p.artist, label: p.artist, sub: '', listened: p.listened, counted: p.counted })))
  const byDay = Array(7).fill(0), byHour = Array(24).fill(0); for (const p of plays) { const d = new Date(p.at); byDay[d.getDay()] += p.listened; byHour[d.getHours()] += p.listened }
  const bestDay = byDay.indexOf(Math.max(...byDay)), bestHour = byHour.indexOf(Math.max(...byHour))
  const card = (l: string, v: string) => <div className="rounded-xl bg-ink2 p-4"><p className="text-xs text-mute">{l}</p><p className="font-display text-xl mt-1">{v}</p></div>
  const List = ({ title, items, unit }: { title: string; items: typeof tracks; unit: string }) => <section><h2 className="font-display text-lg mb-2">{title}</h2>{items.length ? <ol className="space-y-1">{items.map((e, i) => <li key={i} className="flex items-center gap-3 rounded-lg bg-ink2 px-3 py-2 text-sm"><span className="w-5 text-mute">{i + 1}</span><span className="flex-1 min-w-0"><span className="block truncate">{e.label}</span>{e.sub && <span className="block truncate text-xs text-mute">{e.sub}</span>}</span><span className="text-xs text-mute text-right">{e.n} {unit}<br />{fmtDur(e.s)}</span></li>)}</ol> : <p className="text-sm text-mute">Ainda sem reproduções completas.</p>}</section>
  return (
    <div className="p-6 md:p-8 space-y-8"><h1 className="font-display text-3xl">Minha Lua</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {card('Total escutado', `${fmtDur(total)} (${Math.round(total / 60)} min)`)}{card('Hoje', fmtDur(sum(t0)))}{card('Últimos 7 dias', fmtDur(sum(t0 - 6 * 864e5)))}{card('Este mês', fmtDur(sum(new Date(now.getFullYear(), now.getMonth(), 1).getTime())))}
        {card('Música mais ouvida', tracks[0]?.label ?? '—')}{card('Artista mais ouvido', artists[0]?.label ?? '—')}{card('Dia em que mais ouviu', wd[bestDay])}{card('Horário habitual', `${bestHour}h`)}
        {card('Músicas diferentes', String(new Set(counted.map(p => p.trackId)).size))}{card('Artistas descobertos', String(new Set(counted.map(p => p.artist)).size))}</div>
      <div className="grid md:grid-cols-2 gap-6"><section><h2 className="font-display text-lg mb-2">Por dia da semana</h2><Bars data={byDay} labels={wd.map(d => d[0])} /></section><section><h2 className="font-display text-lg mb-2">Por hora do dia</h2><Bars data={byHour} labels={byHour.map((_, i) => (i % 3 ? '' : String(i)))} /></section></div>
      <div className="grid md:grid-cols-2 gap-6"><List title="Top 10 músicas" items={tracks} unit="reproduções" /><List title="Top 10 artistas" items={artists} unit="reproduções" /></div></div>)
}
