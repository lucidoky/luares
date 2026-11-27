import { useState } from 'react'
export default function PlaylistModal({ title, initial, onSubmit, onClose }: { title: string; initial?: { name: string; description: string }; onSubmit: (n: string, d: string) => void; onClose: () => void }) {
  const [name, setName] = useState(initial?.name ?? ''); const [desc, setDesc] = useState(initial?.description ?? '')
  const ok = name.trim().length > 0
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <div role="dialog" aria-label={title} className="w-full max-w-sm rounded-2xl bg-ink2 p-6" onClick={e => e.stopPropagation()}>
        <h2 className="font-display text-xl mb-4">{title}</h2>
        <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="Nome" aria-label="Nome" maxLength={60} className="w-full rounded-lg bg-ink3 px-4 py-2.5 text-sm outline-none mb-3" />
        <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Descrição (opcional)" aria-label="Descrição" rows={3} maxLength={200} className="w-full rounded-lg bg-ink3 px-4 py-2.5 text-sm outline-none mb-4" />
        <div className="flex justify-end gap-2"><button onClick={onClose} className="px-4 py-2 text-sm text-mute hover:text-white">Cancelar</button>
          <button disabled={!ok} onClick={() => { onSubmit(name.trim(), desc.trim()); onClose() }} className="rounded-full bg-white text-ink px-5 py-2 text-sm font-medium disabled:opacity-30">Salvar</button></div>
      </div></div>)
}
