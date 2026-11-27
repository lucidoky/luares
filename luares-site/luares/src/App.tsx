import { useEffect, useState } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import Sidebar, { items } from './components/Sidebar'
import PlayerBar from './components/PlayerBar'
import Home from './pages/Home'
import Search from './pages/Search'
import Liked from './pages/Liked'
import TrackListPage from './pages/TrackListPage'
import LibraryPage from './pages/Library'
import PlaylistPage from './pages/PlaylistPage'
import HistoryPage from './pages/History'
import Stats from './pages/Stats'
import AuthPage from './pages/Auth'
import Profile from './pages/Profile'
import JamPage from './pages/Jam'
import { useAuth } from './store/auth'
import QueuePanel from './components/QueuePanel'
export default function App() {
  const [open, setOpen] = useState(true); const init = useAuth(s => s.init); useEffect(() => { init() }, [])
  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex min-h-0">
        <Sidebar open={open} onToggle={() => setOpen(o => !o)} />
        <main className="flex-1 overflow-y-auto"><Routes><Route path="/" element={<Home />} /><Route path="/search" element={<Search />} /><Route path="/library" element={<LibraryPage />} /><Route path="/playlist/:id" element={<PlaylistPage />} /><Route path="/history" element={<HistoryPage />} /><Route path="/stats" element={<Stats />} /><Route path="/login" element={<AuthPage />} /><Route path="/profile" element={<Profile />} /><Route path="/jam" element={<JamPage />} /><Route path="/jam/:code" element={<JamPage />} /><Route path="/liked" element={<Liked />} /><Route path="/artist/:id" element={<TrackListPage kind="artist" />} /><Route path="/collection/:id" element={<TrackListPage kind="collection" />} /></Routes></main>
        <QueuePanel />
      </div>
      <PlayerBar />
      <nav className="md:hidden flex justify-around bg-ink2 border-t border-ink3 py-2">{items.map(([to, I, l]) => <NavLink key={to} to={to} end aria-label={l} className={({ isActive }) => `p-2 ${isActive ? 'text-white' : 'text-mute'}`}><I size={20} /></NavLink>)}</nav>
    </div>
  )
}
