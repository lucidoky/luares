import { NavLink } from 'react-router-dom'
import { Home, Search, Heart, Library, History, BarChart3, Users, User, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import Moon from './Moon'
import { useAuth } from '../store/auth'
import { useLibrary } from '../store/library'
export const items: [string, any, string][] = [['/', Home, 'Início'], ['/search', Search, 'Pesquisar'], ['/library', Library, 'Minha biblioteca'], ['/liked', Heart, 'Músicas curtidas'], ['/history', History, 'Histórico'], ['/jam', Users, 'Jam'], ['/stats', BarChart3, 'Estatísticas']]
const cls = ({ isActive }: { isActive: boolean }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${isActive ? 'bg-ink3 text-white' : 'text-mute hover:text-white'}`
export default function Sidebar({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const playlists = useLibrary(s => s.playlists); const profile = useAuth(s => s.profile); const user = useAuth(s => s.user)
  return (
    <aside className={`hidden md:flex flex-col bg-ink2 rounded-xl m-2 mr-0 p-3 transition-[width] duration-300 ${open ? 'w-60' : 'w-16'}`}>
      <div className="flex items-center gap-2 px-2 py-3 font-display text-xl"><Moon size={22} />{open && <span>Luares</span>}</div>
      <nav className="mt-4 flex-1 overflow-y-auto">
        {items.map(([to, I, label]) => <NavLink key={to} to={to} end className={cls}><I size={20} />{open && label}</NavLink>)}
        {open && playlists.length > 0 && <><p className="px-3 mt-5 mb-1 text-xs text-mute">Minhas playlists</p>
          {playlists.map(p => <NavLink key={p.id} to={`/playlist/${p.id}`} className={cls}><span className="truncate">{p.name}</span></NavLink>)}</>}
      </nav>
      <NavLink to={user ? '/profile' : '/login'} className={cls}><User size={20} />{open && (profile ? profile.username : user ? 'Meu perfil' : 'Entrar')}</NavLink>
      <button onClick={onToggle} aria-label={open ? 'Recolher barra lateral' : 'Expandir barra lateral'} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-mute hover:text-white">
        {open ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}{open && 'Recolher'}</button>
    </aside>)
}
