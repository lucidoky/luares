import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../store/auth'
import Moon from '../components/Moon'
export default function AuthPage() {
  const nav = useNavigate(); const { signIn, signUp, signInDiscord } = useAuth(); const authError = useAuth(s => s.authError); const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [user, setUser] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  if (!supabase) return <p className="p-8 text-sm">Para criar conta, configure o Supabase no arquivo .env (veja o README) e reinicie o app.</p>
  const valid = /^[a-z0-9_]{3,20}$/.test(user)
  const submit = async () => { setBusy(true); setMsg('')
    try { if (mode === 'in') { await signIn(email, pw); nav('/profile') } else { if (await signUp(email, pw, user)) setMsg('Enviamos um e-mail de confirmação. Confirme e entre.'); else nav('/profile') } }
    catch (e: any) { setMsg(e.message) } setBusy(false) }
  const inp = 'w-full rounded-lg bg-ink3 px-4 py-2.5 text-sm outline-none mb-3'
  return (
    <div className="grid place-items-center p-6 min-h-full"><div className="w-full max-w-sm rounded-2xl bg-ink2 p-7">
      <div className="flex items-center gap-2 font-display text-2xl mb-5"><Moon size={24} />Luares</div>
      <div className="flex gap-2 mb-5">{(['in', 'up'] as const).map(m => <button key={m} onClick={() => setMode(m)} className={`rounded-full px-4 py-1.5 text-sm ${mode === m ? 'bg-white text-ink' : 'bg-ink3 text-mute'}`}>{m === 'in' ? 'Entrar' : 'Criar conta'}</button>)}</div>
      {mode === 'up' && <><input value={user} onChange={e => setUser(e.target.value.toLowerCase())} placeholder="Nome de usuário" aria-label="Nome de usuário" className={inp} /><p className="-mt-2 mb-3 text-xs text-mute">3 a 20 caracteres: letras minúsculas, números e _</p></>}
      <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="E-mail" aria-label="E-mail" className={inp} />
      <input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="Senha (mínimo 6 caracteres)" aria-label="Senha" className={inp} />
      {(msg || authError) && <p role="alert" className="mb-3 text-sm">{msg || authError}</p>}
      <button disabled={busy || !email || pw.length < 6 || (mode === 'up' && !valid)} onClick={submit} className="w-full rounded-full bg-white text-ink py-2.5 text-sm font-medium disabled:opacity-30">{mode === 'in' ? 'Entrar' : 'Criar conta'}</button>
      <div className="flex items-center gap-3 my-5 text-xs text-mute"><span className="h-px flex-1 bg-ink3" />ou<span className="h-px flex-1 bg-ink3" /></div>
      <button disabled={busy} onClick={() => { setBusy(true); setMsg(''); signInDiscord().catch((e: any) => { setMsg(e.message); setBusy(false) }) }}
        className="w-full rounded-full bg-[#5865F2] text-white py-2.5 text-sm font-medium hover:brightness-110 disabled:opacity-40">Continuar com o Discord</button>
    </div></div>)
}
