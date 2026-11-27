export const fmtDur = (s: number) => { const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return h ? `${h} h ${m} min` : `${m} min` }
export const fmtDate = (t: number) => new Date(t).toLocaleDateString('pt-BR')
