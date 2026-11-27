// Envolve a YouTube IFrame Player API com uma interface parecida com a de um <audio>.
declare global { interface Window { YT: any; onYouTubeIframeAPIReady?: () => void } }
interface Handlers { state: (s: number) => void; error: (code: number) => void; tick: (time: number, duration: number, playing: boolean) => void; blocked: () => void }
// Estados do YouTube: -1 sem iniciar, 0 terminou, 1 tocando, 2 pausado, 3 carregando, 5 pronto.
let player: any = null, ready = false, volume = 0.8, currentId = '', wantPlay = false
const pending: Array<() => void> = []
const run = (f: () => void) => (ready ? f() : void pending.push(f))
const st = (): number => (ready ? player.getPlayerState() : -1)
const watch = (id: string) => setTimeout(() => { if (wantPlay && currentId === id && [-1, 2, 5].includes(st())) yt.on.blocked() }, 3000)

export const yt = {
  on: { state: () => {}, error: () => {}, tick: () => {}, blocked: () => {} } as Handlers,
  hasVideo: () => !!currentId,
  paused: () => { const s = st(); return s !== 1 && s !== 3 },
  time: () => (ready ? player.getCurrentTime() || 0 : 0),
  load(id: string, start = 0, autoplay = true) {
    currentId = id; wantPlay = autoplay
    run(() => { autoplay ? player.loadVideoById({ videoId: id, startSeconds: start }) : player.cueVideoById({ videoId: id, startSeconds: start }) })
    if (autoplay) watch(id)
  },
  play() { wantPlay = true; run(() => player.playVideo()); watch(currentId) },
  pause() { wantPlay = false; run(() => player.pauseVideo()) },
  seek(s: number) { run(() => player.seekTo(s, true)) },
  setVolume(v: number) { volume = v; run(() => player.setVolume(Math.round(v * 100))) },
}

function create() {
  const wrap = document.createElement('div')
  // Fora da tela, mas com 200x200 (tamanho mínimo exigido pelo YouTube para o player).
  wrap.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;height:200px;overflow:hidden'
  const el = document.createElement('div'); wrap.appendChild(el); document.body.appendChild(wrap)
  player = new window.YT.Player(el, {
    width: 200, height: 200,
    playerVars: { playsinline: 1, controls: 0, disablekb: 1, fs: 0, rel: 0, origin: location.origin },
    events: {
      onReady: () => { ready = true; player.setVolume(Math.round(volume * 100)); pending.splice(0).forEach(f => f()) },
      onStateChange: (e: any) => yt.on.state(e.data),
      onError: (e: any) => yt.on.error(e.data),
    },
  })
  setInterval(() => { if (ready) yt.on.tick(player.getCurrentTime() || 0, player.getDuration() || 0, player.getPlayerState() === 1) }, 250)
}
function boot() {
  if (window.YT?.Player) return create()
  const prev = window.onYouTubeIframeAPIReady
  window.onYouTubeIframeAPIReady = () => { prev?.(); create() }
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true
  s.onerror = () => yt.on.error(-1)
  document.head.appendChild(s)
}
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot); else boot()
