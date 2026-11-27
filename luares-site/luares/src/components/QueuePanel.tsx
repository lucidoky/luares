import { useState } from 'react'
import { X } from 'lucide-react'
import { usePlayer } from '../store/player'
export default function QueuePanel() {
  const { queue, index, queueOpen, toggleQueue, playAt, removeAt, move, clearQueue } = usePlayer(); const [drag, setDrag] = useState<number | null>(null)
  if (!queueOpen) return null
  return (
    <aside className="fixed md:static inset-y-0 right-0 z-20 w-80 max-w-full bg-ink2 md:rounded-xl md:m-2 md:ml-0 flex flex-col">
      <div className="flex items-center justify-between p-4"><h2 className="font-display text-lg">Fila</h2>
        <div className="flex gap-2"><button onClick={clearQueue} className="text-xs text-mute hover:text-white">Limpar</button><button onClick={toggleQueue} aria-label="Fechar fila"><X size={18} /></button></div></div>
      {queue.length === 0 && <p className="px-4 text-sm text-mute">A fila está vazia. Use "Tocar a seguir" em qualquer música.</p>}
      <ul className="flex-1 overflow-y-auto px-2 pb-2">
        {queue.map((t, i) => (
          <li key={t.id + i} draggable onDragStart={() => setDrag(i)} onDragOver={e => e.preventDefault()} onDrop={() => { if (drag !== null && drag !== i) move(drag, i); setDrag(null) }}
            className={`flex items-center gap-2 rounded-lg px-2 py-1.5 cursor-grab ${i === index ? 'bg-ink3' : 'hover:bg-ink3/50'}`}>
            <button onClick={() => playAt(i)} className="flex flex-1 items-center gap-2 min-w-0 text-left">
              <span className="size-9 rounded bg-ink bg-cover shrink-0" style={{ backgroundImage: t.cover ? `url(${t.cover})` : undefined }} />
              <span className="min-w-0"><span className="block truncate text-sm">{t.title}</span><span className="block truncate text-xs text-mute">{i === index ? 'Tocando agora' : t.artist}</span></span>
            </button>
            {i !== index && <button onClick={() => removeAt(i)} aria-label="Remover da fila" className="p-1 text-mute hover:text-white"><X size={14} /></button>}
          </li>))}
      </ul>
    </aside>
  )
}
