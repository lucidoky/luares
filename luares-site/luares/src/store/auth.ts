import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import { startSync, stopSync } from '../lib/sync'
export interface Profile { id: string; username: string; avatar_url: string | null; is_public: boolean }
interface A { authError: string | null; clearAuthError: () => void; user: { id: string; email?: string } | null; profile: Profile | null; ready: boolean
  init: () => Promise<void>; signIn: (e: string, p: string) => Promise<void>; signUp: (e: string, p: string, u: string) => Promise<boolean>; signInDiscord: () => Promise<void>; signOut: () => Promise<void>
  update: (patch: Partial<Pick<Profile, 'username' | 'avatar_url' | 'is_public'>>) => Promise<void>; uploadAvatar: (f: File) => Promise<void> }
let loaded: string | null = null
// Lê, antes de o Supabase limpar o endereço, um erro de login devolvido na URL (ex.: e-mail do Discord não verificado).
const urlError = (): string | null => {
  try {
    const q = new URLSearchParams(location.hash.replace(/^#/, '')); const w = new URLSearchParams(location.search)
    const d = q.get('error_description') ?? w.get('error_description'); if (!d) return null
    history.replaceState(null, '', location.pathname); return d.replace(/\+/g, ' ')
  } catch { return null }
}
const startError = urlError()
export const useAuth = create<A>((set, get) => {
  const apply = async (user: A['user']) => {
    if (user?.id === loaded) return; loaded = user?.id ?? null; set({ user })
    if (!user || !supabase) { set({ profile: null }); stopSync(); return }
    let { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
    if (!data) { await new Promise(r => setTimeout(r, 800)); data = (await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()).data }
    if (!data) { // o gatilho do banco não criou o perfil: cria aqui com o nome e a foto da conta
      const meta: any = (await supabase.auth.getUser()).data.user?.user_metadata ?? {}
      let base = String(meta.username || meta.user_name || meta.preferred_username || meta.full_name || meta.name || '').toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 20)
      if (base.length < 3) base = 'luar_' + user.id.slice(0, 6)
      let r = await supabase.from('profiles').insert({ id: user.id, username: base, avatar_url: meta.avatar_url ?? null }).select().maybeSingle()
      if (r.error?.code === '23505') r = await supabase.from('profiles').insert({ id: user.id, username: base.slice(0, 15) + '_' + user.id.slice(0, 4), avatar_url: meta.avatar_url ?? null }).select().maybeSingle()
      if (r.error) set({ authError: 'Não foi possível criar seu perfil: ' + r.error.message + '. Confira se o arquivo supabase/schema.sql foi executado no Supabase.' })
      data = r.data
    }
    set({ profile: data as Profile | null }); startSync(user.id)
  }
  return { authError: startError, clearAuthError: () => set({ authError: null }), user: null, profile: null, ready: false,
    init: async () => { if (!supabase) return set({ ready: true })
      supabase.auth.onAuthStateChange((_e, sess) => { setTimeout(() => apply(sess?.user ?? null), 0) })
      await apply((await supabase.auth.getSession()).data.session?.user ?? null); set({ ready: true }) },
    signIn: async (email, password) => { const { error } = await supabase!.auth.signInWithPassword({ email, password }); if (error) throw error },
    signUp: async (email, password, username) => { const { data, error } = await supabase!.auth.signUp({ email, password, options: { data: { username } } }); if (error) throw error; return !data.session },
    signInDiscord: async () => { const { error } = await supabase!.auth.signInWithOAuth({ provider: 'discord', options: { redirectTo: `${location.origin}/profile` } }); if (error) throw error },
    signOut: async () => { await supabase!.auth.signOut(); stopSync(); loaded = null; set({ user: null, profile: null }) },
    update: async patch => { const u = get().user; if (!u || !supabase) return
      const { data, error } = await supabase.from('profiles').update(patch).eq('id', u.id).select().single()
      if (error) throw new Error(error.code === '23505' ? 'Este nome de usuário já está em uso.' : error.message); set({ profile: data as Profile }) },
    uploadAvatar: async f => { const u = get().user; if (!u || !supabase) return
      const path = `${u.id}/avatar-${Date.now()}`; const { error } = await supabase.storage.from('avatars').upload(path, f, { upsert: true }); if (error) throw error
      await get().update({ avatar_url: supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl }) } }
})
