import { useEffect, useRef, useState } from 'react'
import { AudioLines, Check, ChevronDown, CloudRain, Pause, Play, Volume1, Volume2, Waves, Wind, X } from 'lucide-react'
import { GlassButton } from './components/liquid-glass/glass-button'
import { Soundscape, sounds } from './audio'

const icons = [Waves, CloudRain, Wind]
export function SoundPanel() {
  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [selected, setSelected] = useState(0)
  const [volume, setVolume] = useState(.27)
  const [failed, setFailed] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const audio = useRef<Soundscape | null>(null)
  const trigger = () => root.current?.querySelector('button')
  useEffect(() => () => audio.current?.close(), [])
  useEffect(() => {
    if (!open) return
    const away = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        trigger()?.focus()
      }
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('focusin', away)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('focusin', away)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  async function play(i: number) {
    setSelected(i)
    setFailed(false)
    try {
      audio.current ??= new Soundscape()
      setPlaying(true)
      await audio.current.play(i, volume)
    } catch {
      setPlaying(false)
      setFailed(true)
    }
  }
  function toggle() {
    if (playing) {
      audio.current?.pause()
      setPlaying(false)
    } else void play(selected)
  }
  return <div className="sound-root" ref={root}>
    <GlassButton size="lg" tint={.38} className={'sound-btn ' + (playing ? 'playing' : '')}
      aria-label="Sounds" aria-expanded={open} aria-controls={open ? 'sound-panel' : undefined}
      onClick={() => setOpen(!open)}>
      <span className="wave-icon"><AudioLines /></span>
      <span className="sound-label">{playing ? sounds[selected].hz + ' Hz' : 'Sounds'}</span>
      <ChevronDown className="chevron" />
    </GlassButton>
    {open && <section className="sound-panel" id="sound-panel" aria-label="Ambient sounds">
      <div className="panel-heading">
        <h2>Sounds</h2>
        <button className="small" aria-label="Close sounds" onClick={() => { setOpen(false); trigger()?.focus() }}><X /></button>
      </div>
      {sounds.map(({title,hz}, i) => {
        const Icon = icons[i]
        return <button key={title} className="track" aria-pressed={i===selected} onClick={() => void play(i)}>
          <Icon />{title}<span>{hz} Hz</span>{i===selected && <Check />}
        </button>
      })}
      <div className="volume-row">
        <button className="player" aria-label={playing ? 'Pause sound' : 'Play sound'} onClick={toggle}>
          {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </button>
        <Volume1 />
        <input type="range" aria-label="Volume" min="0" max="100" value={Math.round(volume * 100)}
          onChange={e => {
            const level = Number(e.target.value) / 100
            setVolume(level)
            if (playing) audio.current?.setVolume(level)
          }} />
        <Volume2/>
      </div>
      {failed && <p role="alert">Playback couldn’t start. Tap play to retry.</p>}
    </section>}
  </div>
}
