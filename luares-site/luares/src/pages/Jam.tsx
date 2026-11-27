import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Copy, Crown, Plus, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { searchTracks, Track } from '../lib/youtube'
import { useAuth } from '../store/auth'
import { useJam, Room } from '../store/jam'
import { usePlayer } from '../store/player'
const Avatar = ({ name, src }: { name: string; src: string }) => <span title={name} className="size-9 rounded-full bg-ink3 bg-cover grid place-items-center text-sm" style={{ backgroundImage: src ? `url(${src})` : undefined }}>{!src && name[0]?.toUpperCase()}</span>
export default function JamPage() {
  const { code } = useParams(); const user = useAuth(s => s.user); const j = useJam(); const cur = usePlayer(s => s.queue[s.index]); const playing = usePlayer(s => s.playing)
  const [f, setF] = useState({ name: '', isPublic: false, guestsQueue: true, hostOnly: true }); const [code2, setCode2] = useState(''); const [pub, setPub] = useState<Room[]>([])
  const [q, setQ] = useState(''); const [res, setRes] = useState<Track[]>([]); const [copied, setCopied] = useState(false)
  useEffect(() => { if (code && user && !j.room) j.join(code) }, [code, user])
  useEffect(() => { if (!j.room && supabase && user) supabase.from('jam_rooms').select('*').eq('is_public', true).order('created_at', { ascending: false }).limit(10).then(r => setPub((r.data ?? []) as Room[])) }, [j.room, user])
  useEffect(() => { if (q.trim().length < 2) return setRes([]); const id = setTimeout(() => searchTracks(q.trim()).then(setRes).catch(() => setRes([])), 400); return () => clearTimeout(id) }, [q])
  if (!supabase) return <p className="p-8 text-sm">A Jam precisa do Supabase. Configure o arquivo .env (veja o README).</p>
  if (!user) return <p className="p-8 text-sm">Entre para criar ou participar de uma Jam. <Link to="/login" className="underline">Entrar</Link></p>
  const inp = 'w-full rounded-lg bg-ink3 px-4 py-2.5 text-sm outline-none'
  if (!j.room) return (
    <div className="p-6 md:p-8 space-y-8 max-w-3xl"><h1 className="font-display text-3xl">Luares Jam</h1>{j.error && <p role="alert" className="text-sm">{j.error}</p>}
      <div className="grid md:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-ink2 p-5 space-y-3"><h2 className="font-display text-lg">Criar uma sala</h2>
          <input className={inp} placeholder="Nome da sala" aria-label="Nome da sala" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} maxLength={40} />
          {([['isPublic', 'Sala pública (aparece na lista)'], ['guestsQueue', 'Participantes podem adicionar músicas'], ['hostOnly', 'Só o anfitrião controla a reprodução']] as const).map(([k, l]) => <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-white" checked={f[k]} onChange={e => setF({ ...f, [k]: e.target.checked })} />{l}</label>)}
          <button disabled={!f.name.trim()} onClick={() => j.create({ ...f, name: f.name.trim() })} className="rounded-full bg-white text-ink px-5 py-2 text-sm font-medium disabled:opacity-30">Criar Jam</button></section>
        <section className="rounded-2xl bg-ink2 p-5 space-y-3"><h2 className="font-display text-lg">Entrar com código</h2>
          <input className={`${inp} uppercase tracking-widest`} placeholder="CÓDIGO" aria-label="Código" value={code2} onChange={e => setCode2(e.target.value)} maxLength={6} />
          <button disabled={code2.trim().length < 6} onClick={() => j.join(code2)} className="rounded-full bg-white text-ink px-5 py-2 text-sm font-medium disabled:opacity-30">Entrar</button>
          <h3 className="pt-3 text-sm text-mute">Salas públicas</h3>{pub.length === 0 ? <p className="text-sm text-mute">Nenhuma sala pública agora.</p> : pub.map(r => <button key={r.id} onClick={() => j.join(r.code)} className="block w-full truncate rounded-lg px-3 py-2 text-left text-sm hover:bg-ink3">{r.name}</button>)}</section></div></div>)
  const r = j.room; const link = `${location.origin}/jam/${r.code}`
  return (
    <div className="p-6 md:p-8 space-y-6 max-w-3xl">
      <header className="flex items-center gap-5"><div className="relative size-16 shrink-0 grid place-items-center"><span className={`absolute inset-0 rounded-full border border-white/40 ${playing ? 'jam-ring' : ''}`} /><span className={`absolute inset-2 rounded-full border border-white/30 ${playing ? 'jam-ring [animation-delay:.6s]' : ''}`} /><span className="size-5 rounded-full bg-white" /></div>
        <div className="min-w-0 flex-1"><h1 className="font-display text-3xl truncate">{r.name}</h1><p className="text-sm text-mute">Código {r.code} · {j.canControl ? (j.isHost ? 'Você controla a reprodução' : 'Você pode controlar') : 'Só o anfitrião controla'}</p></div>
        <button onClick={() => { navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500) }} className="flex items-center gap-2 rounded-full bg-ink2 px-4 py-2 text-sm"><Copy size={15} />{copied ? 'Copiado' : 'Copiar link'}</button>
        <button onClick={j.leave} className="rounded-full bg-ink2 px-4 py-2 text-sm hover:bg-ink3">{j.isHost ? 'Encerrar' : 'Sair'}</button></header>
      {j.error && <p role="alert" className="text-sm">{j.error}</p>}
      <section><h2 className="font-display text-lg mb-2">Participantes ({j.members.length})</h2><div className="flex flex-wrap gap-3">{j.members.map(m => <div key={m.id} className="flex items-center gap-2 text-sm"><Avatar name={m.username} src={m.avatar} />{m.username}{m.id === r.host_id && <Crown size={14} aria-label="Anfitrião" />}</div>)}</div></section>
      <section><h2 className="font-display text-lg mb-2">Tocando agora</h2>{cur ? <p className="text-sm">{cur.title} <span className="text-mute">· {cur.artist}</span></p> : <p className="text-sm text-mute">Nada tocando. {j.isHost ? 'Adicione músicas e a primeira começa sozinha.' : 'Aguardando o anfitrião.'}</p>}</section>
      <section><h2 className="font-display text-lg mb-2">Fila compartilhada</h2>{j.queue.length === 0 ? <p className="text-sm text-mute">A fila está vazia.</p> : <ol className="space-y-1">{j.queue.map((t, i) => <li key={t.rowId} className="flex items-center gap-3 rounded-lg bg-ink2 px-3 py-2 text-sm"><span className="w-5 text-mute">{i + 1}</span><span className="flex-1 truncate">{t.title} <span className="text-mute">· {t.artist}</span></span>{j.isHost && <button onClick={() => j.remove(t.rowId)} aria-label="Remover" className="text-mute hover:text-white"><X size={15} /></button>}</li>)}</ol>}</section>
      {(j.isHost || r.guests_can_queue) ? <section><h2 className="font-display text-lg mb-2">Adicionar músicas</h2>
        <input className={inp} placeholder="Buscar música" aria-label="Buscar música" value={q} onChange={e => setQ(e.target.value)} />
        <ul className="mt-2">{res.slice(0, 8).map(t => <li key={t.id} className="flex items-center gap-3 px-2 py-1.5 text-sm"><span className="flex-1 truncate">{t.title} <span className="text-mute">· {t.artist}</span></span><button onClick={() => j.add(t)} aria-label="Adicionar à Jam" className="p-1 text-mute hover:text-white"><Plus size={18} /></button></li>)}</ul></section>
        : <p className="text-sm text-mute">O anfitrião desativou a adição de músicas por participantes.</p>}
    </div>)
}
