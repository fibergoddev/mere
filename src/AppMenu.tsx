import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { CheckCheck, CloudDownload, Ellipsis, MonitorDown, Moon, RefreshCw, Sparkles, Sun, X } from 'lucide-react'
import { GlassButton } from './components/liquid-glass/glass-button'

interface InstallEvent extends Event {
  prompt():Promise<void>
  userChoice:Promise<{outcome:'accepted'|'dismissed'}>
}
let installPrompt: InstallEvent | null = null
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault()
  installPrompt = event as InstallEvent
})

const stateChange = new EventTarget()
let offline: 'preparing'|'ready'|'failed'|'unsupported' = 'preparing'
function setStatus(value:typeof offline) {
  offline = value
  stateChange.dispatchEvent(new Event('status'))
}
function subscribe(listener:()=>void) {
  stateChange.addEventListener('status',listener)
  return () => stateChange.removeEventListener('status',listener)
}
async function register() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return setStatus('unsupported')
  setStatus('preparing')
  try {
    const reg = await navigator.serviceWorker.register('/sw.js', {updateViaCache:'none'})
    const watch = ()=>{
      const worker = reg.installing
      if (!worker) return
      worker.addEventListener('statechange',()=>{
        if (worker.state==='redundant' && !reg.active) setStatus('failed')
      })
    }
    reg.addEventListener('updatefound', watch)
    watch()
    if (!reg.installing && !reg.waiting && !reg.active) return setStatus('failed')
    await navigator.serviceWorker.ready
    setStatus('ready')
  } catch { setStatus('failed') }
}
if (document.readyState==='complete') void register()
else window.addEventListener('load', register, {once:true})
window.addEventListener('online',()=>{ if (offline==='failed') void register() })

function installHelp() {
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)) {
    return 'In Safari, tap Share, then Add to Home Screen. Choose Open as Web App if shown, then tap Add.'
  }
  if (/Android/.test(navigator.userAgent)) return 'Open your browser menu and choose Install app or Add to Home screen.'
  if (/Macintosh/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent)) return 'In Safari, open the File menu and choose Add to Dock.'
  return 'Look for the install icon in your address bar or Install mere in the browser menu. If neither appears, try opening this page in Chrome or Edge.'
}

type Props = { dark:boolean, toggle:()=>void, surprise:()=>void }
export function AppMenu({dark,toggle,surprise}:Props) {
  const [open,setOpen] = useState(false)
  const [help,setHelp] = useState(false)
  const [installed,setInstalled] = useState(matchMedia('(display-mode: standalone)').matches ||
    Boolean((navigator as Navigator & {standalone?:boolean}).standalone))
  const status = useSyncExternalStore(subscribe,()=>offline)
  const root = useRef<HTMLDivElement>(null)
  function close() { setOpen(false); setHelp(false) }
  useEffect(()=>{
    const done = ()=>{ setInstalled(true); installPrompt = null; close() }
    window.addEventListener('appinstalled',done)
    return ()=>window.removeEventListener('appinstalled',done)
  },[])
  useEffect(()=>{
    if (!open) return
    const outside = (e:Event)=>{ if(!root.current?.contains(e.target as Node)) close() }
    const key = (e:KeyboardEvent)=>{
      if(e.key==='Escape'){ close(); root.current?.querySelector('button')?.focus() }
    }
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    document.addEventListener('keydown',key)
    return ()=>{
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
      document.removeEventListener('keydown',key)
    }
  },[open])
  async function install() {
    const prompt = installPrompt
    if (!prompt) return setHelp(!help)
    try {
      await prompt.prompt()
      installPrompt = null
      const choice = await prompt.userChoice
      if(choice.outcome==='accepted') setInstalled(true)
      close()
    } catch { setHelp(true) }
  }
  return <div className="more" ref={root}>
    <GlassButton size="lg" tint={.38} aria-label="More options" aria-expanded={open}
      className="orb" onClick={()=>open?close():setOpen(true)}><Ellipsis/></GlassButton>
    {open && <section aria-label="App options" className="sound-panel options">
      <div className="panel-heading">
        <h2>mere</h2>
        <button className="small" aria-label="Close options" onClick={close}><X/></button>
      </div>
      <button className="track" onClick={()=>{ close(); surprise() }}><Sparkles/>Surprise me</button>
      <button className="track mobile-mode" onClick={toggle}>{dark ? <Sun/> : <Moon/>}{dark?'Light mode':'Dark mode'}</button>
      {!installed && <button className="track" aria-expanded={help} onClick={install}><MonitorDown/>Install mere</button>}
      {help && <p className="instructions">{installHelp()}</p>}
      {status==='failed' ? <button className="track" onClick={register}><RefreshCw/>Retry offline download</button> :
      status!=='unsupported' && <div className="offline" role="status">
        {status==='ready' ? <><CheckCheck/>Ready offline</> : <><CloudDownload/>Preparing for offline use…</>}
      </div>}
    </section>}
  </div>
}
