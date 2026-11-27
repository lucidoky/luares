import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../store/auth'
export default function Profile() {
  const { user, profile, update, uploadAvatar, signOut } = useAuth(); const [name, setName] = useState(profile?.username ?? ''); const [msg, setMsg] = useState(''); const authError = useAuth(s => s.authError)
  useEffect(() => { setName(profile?.username ?? '') }, [profile?.username])
  if (!user) return <p className="p-8 text-sm">{authError && <span className="block mb-3">Não foi possível entrar: {authError}</span>}Você não está conectado. <Link to="/login" className="underline">Entrar ou criar conta</Link></p>
  if (!profile) return <p className="p-8 text-sm text-mute">{authError ?? 'Carregando perfil…'}</p>
  const run = async (f: () => Promise<void>, ok: string) => { setMsg(''); try { await f(); setMsg(ok) } catch (e: any) { setMsg(e.message) } }
  return (
    <div className="p-6 md:p-8 max-w-lg space-y-6"><h1 className="font-display text-3xl">Perfil</h1>
      <div className="flex items-center gap-4"><div className="size-20 rounded-full bg-ink3 bg-cover grid place-items-center text-2xl" style={{ backgroundImage: profile.avatar_url ? `url(${profile.avatar_url})` : undefined }}>{!profile.avatar_url && profile.username[0]?.toUpperCase()}</div>
        <label className="cursor-pointer rounded-full bg-ink2 px-4 py-2 text-sm hover:bg-ink3">Alterar foto<input type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) run(() => uploadAvatar(f), 'Foto atualizada.') }} /></label></div>
      <div className="flex gap-2"><input value={name} onChange={e => setName(e.target.value.toLowerCase())} aria-label="Nome de usuário" className="flex-1 rounded-lg bg-ink2 px-4 py-2.5 text-sm outline-none" />
        <button disabled={!/^[a-z0-9_]{3,20}$/.test(name) || name === profile.username} onClick={() => run(() => update({ username: name }), 'Nome atualizado.')} className="rounded-full bg-white text-ink px-5 text-sm font-medium disabled:opacity-30">Salvar</button></div>
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={profile.is_public} onChange={e => run(() => update({ is_public: e.target.checked }), 'Privacidade atualizada.')} className="accent-white" />Perfil público</label>
      {msg && <p role="status" className="text-sm text-mute">{msg}</p>}
      <p className="text-sm text-mute">{user.email}</p>
      <div className="flex gap-3 text-sm"><Link to="/library" className="underline">Playlists</Link><Link to="/liked" className="underline">Curtidas</Link><Link to="/stats" className="underline">Estatísticas</Link></div>
      <button onClick={signOut} className="rounded-full bg-ink2 px-5 py-2 text-sm hover:bg-ink3">Sair</button></div>)
}
