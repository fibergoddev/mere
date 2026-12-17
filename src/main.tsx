import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowUp, Check, Download, Heart, Layers, Maximize, Moon, Share2, Sparkles, Sun, X } from 'lucide-react'
import { GlassButton } from './components/liquid-glass/glass-button'
import { GlassTabs } from './components/liquid-glass/glass-tabs'
import { localDay, streamAt, findPost, type Post } from './feed'
import { surpriseAt } from './surprises'
import { AppMenu } from './AppMenu'
import { download, Poster } from './Poster'
import { SoundPanel } from './SoundPanel'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource-variable/fraunces/index.css'
import '@fontsource/dm-serif-display/latin-400.css'
import '@fontsource/caveat/latin-600.css'
import '@fontsource/lora/latin-500.css'
import '@fontsource/lora/latin-500-italic.css'
import './style.css'

const read = (key: string) => {
  try { return localStorage.getItem('mere.' + key) } catch { return null }
}
function write(key: string, value: string) {
  try { localStorage.setItem('mere.' + key, value); return true } catch { return false }
}
function readSaved(): string[] {
  try {
    const ids: unknown = JSON.parse(read('saved') || '[]')
    if (Array.isArray(ids)) return ids.filter(id => typeof id === 'string' && findPost(id))
  } catch { /* Ignore an unreadable browser cache. */ }
  return []
}

function nextUnread(day: number) {
  const [date,index] = (read('dated-progress') || '').split(':').map(Number)
  return date === day && Number.isSafeInteger(index) && index >= 0 && index < 1e10 ? index : 0
}

const views = [
  {value:'feed', label:'Feed', icon: <Layers/>},
  {value:'saved', label:'Saved', icon: <Heart/>},
] as const
type View = 'feed' | 'saved'
const shared = findPost(new URLSearchParams(location.search).get('post') ?? '')
const shortcut = new URLSearchParams(location.search).get('view')
const seed = Number(read('shuffle') ?? crypto.getRandomValues(new Uint32Array(1))[0])>>>0
write('shuffle',String(seed))
let bonusCount = Math.max(0,Number(read('bonus')) || 0)
function drawBonus(day:number) {
  // Start away from the first surprise cards in the feed. A shuffled group
  // gives each type a turn before another illustration of that type.
  const turn = Math.floor(bonusCount/3)
  const type = ((seed + turn*13)%3 + (bonusCount%3)*(turn%2+1))%3
  write('bonus',String(++bonusCount))
  return surpriseAt(day,3*(64+(seed%101)+turn)+type)
}

const Top = memo(function Top({view, onView, home,surprise}: {view:View, onView:(v:View)=>void, home:()=>void,surprise:()=>void}) {
  const [dark,setDark] = useState(read('theme') === 'dark')
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    document.querySelector('meta[name=theme-color]')?.setAttribute('content',dark ? '#142032' : '#e4f1fa')
    write('theme', dark ? 'dark' : 'light')
  },[dark])
  return <header>
    <button className="brand" aria-label="mere home" onClick={home}>
      <img src="/sun.png" alt=""/>mere
    </button>
    <GlassTabs size="lg" aria-label="Browse" options={views} value={view}
      className="tabs" highlightClassName="selection" onValueChange={onView} />
    <div className="top-actions">
      <SoundPanel/>
      <GlassButton className="orb mode" tint={.38} size="lg" aria-label={dark?'Light mode':'Dark mode'} onClick={()=>setDark(!dark)}>
        {dark ? <Sun/> : <Moon/>}
      </GlassButton>
      <AppMenu dark={dark} toggle={()=>setDark(!dark)} surprise={surprise}/>
    </div>
  </header>
})

type ActionsProps = {post: Post, saved: boolean, save: (post:Post)=>void, expand?:()=>void, notify:(s:string)=>void}
const Actions = memo(function Actions({post,saved,save,expand,notify}:ActionsProps) {
  const [copied,setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1700)
    return () => clearTimeout(t)
  }, [copied])
  const share = async () => {
    const url = new URL(location.pathname,location.origin)
    url.searchParams.set('post',post.id)
    try {
      if (navigator.share) {
        await navigator.share({title:'mere',text:[post.stamp,post.first,post.last].filter(Boolean).join('\n'),url:url.href})
      } else {
        await navigator.clipboard.writeText(url.href)
        setCopied(true)
        notify('Link copied')
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      window.prompt('Copy this link to share the post', url.href)
    }
  }
  const saveLabel = saved ? 'Remove from saved' : 'Save'
  return <div className="actions">
    <button className={'bubble heart' + (saved?' loved':'')} aria-label={saveLabel} aria-pressed={saved} title={saveLabel} onClick={()=>save(post)}>
      <Heart fill={saved?'currentColor':'none'}/>
    </button>
    <button className="bubble" aria-label="Download" title="Download" onClick={()=>void download(post).catch(()=>notify('Download failed. Please try again.'))}><Download/></button>
    <button className="bubble" aria-label="Share" title="Share" onClick={share}>{copied?<Check/>:<Share2/>}</button>
    {expand && <button className="bubble" aria-label="Expand" title="Expand" onClick={expand}><Maximize/></button>}
  </div>
})

function Lightbox({close,another, ...props}:ActionsProps & {close:()=>void,another:()=>void}) {
  const element = useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    const dialog = element.current!
    dialog.showModal()
    return () => dialog.close()
  },[])
  return <dialog ref={element} aria-label="Expanded post" onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <button aria-label="Close" className="bubble close" onClick={close}><X/></button>
    <div className="art" key={props.post.id} aria-live="polite"><Poster post={props.post} priority/></div>
    <div className="light-actions">
      <Actions {...props}/>
      {props.post.id.startsWith('s') && <button className="bubble" aria-label="Another surprise" title="Another surprise" onClick={another}><Sparkles/></button>}
    </div>
  </dialog>
}

const Entry = memo(function Entry({index,base,post,saved,save,expand,notify,active}:Omit<ActionsProps,'expand'> & {index:number,base:number,active:boolean,expand:(p:Post)=>void}){
  return <article className="entry" style={{top:'calc(var(--step) * '+(index-base)+')'}} aria-label={'Post '+(index+1)}>
    <button className="art" aria-label={'Expand post. '+(post.stamp ? post.stamp+'. ' : '')+post.first+' '+post.last} onClick={()=>expand(post)}>
      <Poster post={post} priority={active}/>
    </button>
    <Actions post={post} saved={saved} save={save} notify={notify} expand={()=>expand(post)}/>
  </article>
})

function App() {
  const [day,setDay] = useState(localDay)
  const [view,setView] = useState<View>(shortcut==='saved'?'saved':'feed')
  const [saved,setSaved] = useState(readSaved)
  const [expanded,setExpanded] = useState<Post | undefined>(()=>shared || (shortcut==='surprise'?drawBonus(day):undefined))
  const surprise = useCallback(()=>{
    if(location.search) history.replaceState({},'',location.pathname)
    setExpanded(drawBonus(day))
  },[day])
  const [toast,setToast] = useState('')
  const toastTimer = useRef(0)
  const [active,setActive] = useState(() => view==='feed'?nextUnread(day):0)
  const scroller = useRef<HTMLElement>(null)
  const ruler = useRef<HTMLDivElement>(null)
  const lastIndex = useRef(active)
  const position = useRef({feed:nextUnread(day),saved:0})
  // Keep the browser's scrollable surface small even after thousands of posts.
  const [origin,setOrigin] = useState(()=>Math.max(0,nextUnread(day)-256))
  const notify = useCallback((message:string) => {
    window.clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = window.setTimeout(()=>setToast(''),1800)
  },[])
  const onlySaved = view === 'saved'
  const base = onlySaved ? 0 : origin
  const last = onlySaved ? saved.length-1 : Infinity
  const current = Math.min(active, last)
  useEffect(() => {
    if (onlySaved || expanded || current < 0) return
    // A glimpse while scrolling past shouldn't move the bookmark. Reopening
    // on this device starts at the next note, with earlier ones still above.
    const timer = window.setTimeout(() => {
      if (!document.hidden && current >= nextUnread(day)) {
        write('dated-progress',day + ':' + (current+1))
      }
    }, 2200)
    return () => clearTimeout(timer)
  },[day, current, expanded, onlySaved])
  const step = useCallback(()=>ruler.current?.getBoundingClientRect().height || 1,[])
  const move = useCallback((delta:number) => {
    const source = scroller.current!
    const target = Math.max(0,Math.min(last-base,Math.round(source.scrollTop / step()) + delta))
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    source.scrollTo({top:target*step(),behavior:reduced?'instant':'smooth'})
  },[last,step,base])
  const save = useCallback((post:Post)=>{
    const removing = saved.includes(post.id)
    const ids = removing ? saved.filter(id=>id!==post.id) : [post.id,...saved]
    setSaved(ids)
    if (!write('saved', JSON.stringify(ids))) notify('Saved changes only last until this tab closes')
    else notify(removing ? 'Removed from saved' : 'Saved')
  },[saved,notify])

  const change = useCallback((next:View)=>{
    if (location.search && !expanded) history.replaceState({},'',location.pathname)
    setView(next)
  },[expanded])
  const home = useCallback(()=>{
    position.current.feed = 0
    setOrigin(0)
    setView('feed')
    setActive(0)
    lastIndex.current = 0
    scroller.current?.scrollTo({top:0, behavior:'instant'})
  },[])
  useLayoutEffect(()=>{
    const index = Math.max(0,Math.min(position.current[view], last))
    lastIndex.current = index
    setActive(index)
    const target = scroller.current!
    const align = ()=>{ target.scrollTop = (lastIndex.current-base)*step() }
    align()
    const resize = new ResizeObserver(align)
    resize.observe(ruler.current!)
    return ()=>resize.disconnect()
  },[view,step,day,last,base])

  useEffect(()=>{
    const update = () => {
      const now = localDay()
      if (now !== day) {
        position.current.feed = 0
        setOrigin(0)
        setDay(now)
      }
    }
    const sync = (e:StorageEvent) => {
      if (e.key === 'mere.saved') setSaved(readSaved())
    }
    window.addEventListener('storage',sync)
    document.addEventListener('visibilitychange',update)
    const nextDay = new Date()
    nextDay.setHours(24,0,0,0)
    const midnight = setTimeout(update,Math.max(0,nextDay.getTime()-Date.now())+50)
    const timer = setInterval(update,30_000)
    return ()=>{
      window.removeEventListener('storage',sync)
      document.removeEventListener('visibilitychange',update)
      clearInterval(timer)
      clearTimeout(midnight)
    }
  },[day])

  useEffect(()=>{
    const key = (e:KeyboardEvent) => {
      if (expanded || e.altKey || e.ctrlKey || e.metaKey || e.target instanceof HTMLInputElement) return
      if (document.querySelector('.sound-panel') || (e.target as Element)?.closest('[role=radiogroup]')) return
      if (e.code === 'Space' && (e.target as Element)?.closest('button')) return
      if (['ArrowDown','PageDown','Space','ArrowUp','PageUp'].includes(e.code)) {
        e.preventDefault()
        move(e.code.endsWith('Up') || e.shiftKey ? -1 : 1)
      }
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[expanded,move])
  function handleScroll() {
    const relative = Math.max(0,Math.round(scroller.current!.scrollTop/step()))
    const index = Math.max(0,Math.min(last,base+relative))
    if(!onlySaved && (relative>1024 || (base>0 && relative<64))) setOrigin(Math.max(0,index-256))
    position.current[view] = lastIndex.current = index
    setActive(index)
  }

  const cards = useMemo(()=>{
    const entries = []
    for(let i=Math.max(0,current-2); i<=Math.min(current+3,last); i++) {
      const post = onlySaved ? findPost(saved[i])! : streamAt(day,i,seed)
      entries.push(<Entry key={post.id} index={i} base={base} post={post} active={i===current}
        saved={saved.includes(post.id)} save={save} notify={notify} expand={setExpanded}/>)
    }
    return entries
  },[current,last,onlySaved,saved,day,save,notify,base])
  const end = Math.max(0,onlySaved ? last : Math.max(current,position.current.feed)-base+3)
  return <>
    <div className="sky"/>
    <Top view={view} onView={change} home={home} surprise={surprise}/>
    {!onlySaved && <button className="surprise bubble" onClick={surprise}><Sparkles/>Surprise me</button>}
    <main ref={scroller} onScroll={handleScroll} aria-label={onlySaved?'Saved posts':'Daily feed'} tabIndex={-1}>
      <div ref={ruler} className="ruler"/>
      {last < 0 ? <section className="empty">
        <Heart strokeWidth={1.35} />
        <h1>Keep a little good.</h1>
        <p>Tap a heart to save a post on this device.</p>
        <button onClick={home}>Back to feed</button>
      </section> : <div className="stack" style={{height:'calc(var(--step) * '+end+' + 100%)'}}>{cards}</div>}
    </main>
    {last>0 && <nav aria-label="Scroll posts">
      <button className="bubble" aria-label="Previous post" disabled={current<=0} onClick={()=>move(-1)}><ArrowUp/></button>
      <button className="bubble" aria-label="Next post" disabled={current>=last} onClick={()=>move(1)}><ArrowDown/></button>
    </nav>}
    {expanded && <Lightbox another={surprise} close={()=>{
      setExpanded(undefined)
      if(location.search) history.replaceState({},'',location.pathname)
    }} post={expanded} saved={saved.includes(expanded.id)} save={save} notify={notify}/>}
    <div role="status" className={'toast' + (toast?' visible':'')}>{toast}</div>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)


