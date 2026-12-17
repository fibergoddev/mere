export const sounds = [
  { title: 'Ocean drift', hz: 432, cutoff: 630, speed: 0.084 },
  { title: 'Soft rain', hz: 528, cutoff: 2400, speed: 0.041 },
  { title: 'Evening breeze', hz: 396, cutoff: 340, speed: 0.059 },
]

/** One local audio graph. Start it only in a user gesture. */
export class Soundscape {
  private ctx = new AudioContext()
  private master = this.ctx.createGain()
  private bed?: GainNode
  private sources: AudioScheduledSourceNode[] = []
  private noise: AudioBuffer
  private selected = -1
  private suspendTimer = 0

  constructor() {
    const ctx = this.ctx
    this.master.gain.value = 0
    this.master.connect(ctx.destination)
    this.noise = ctx.createBuffer(2, ctx.sampleRate * 8, ctx.sampleRate)
    for (let channel = 0; channel < 2; channel++) {
      const samples = this.noise.getChannelData(channel)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    }
  }

  private compose(index: number) {
    const { hz, cutoff, speed } = sounds[index]
    const ctx = this.ctx
    const t = ctx.currentTime
    this.bed?.gain.setTargetAtTime(0, t, 0.18)
    this.sources.forEach(s => s.stop(t + 1.3))
    this.sources = []
    const layer = this.bed = ctx.createGain()
    layer.gain.value = 0
    layer.gain.setTargetAtTime(1, t, 0.35)
    layer.connect(this.master)
    const start = (node: AudioScheduledSourceNode) => {
      this.sources.push(node)
      node.start()
    }
    const modulate = (target: AudioParam, rate: number, amount: number) => {
      const lfo = ctx.createOscillator()
      const depth = ctx.createGain()
      lfo.frequency.value = rate
      depth.gain.value = amount
      lfo.connect(depth).connect(target)
      start(lfo)
    }
    // A quiet open fifth with the selected frequency in the upper voice.
    const voices = [[0.25, .088], [.5, .06], [.75, .035], [1, .034], [1.125, .011], [1.5, .006]]
    voices.forEach(([multiple, volume], i) => {
      const wave = ctx.createOscillator()
      const gain = ctx.createGain()
      wave.frequency.value = hz * multiple
      gain.gain.value = volume
      modulate(gain.gain, .021 + i * .011, volume * .7)
      wave.connect(gain).connect(layer)
      start(wave)
    })
    const wind = ctx.createBufferSource()
    wind.buffer = this.noise
    wind.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = cutoff
    modulate(filter.frequency, speed, cutoff * .36)
    const level = ctx.createGain()
    level.gain.value = index === 1 ? .18 : .38
    modulate(level.gain, speed * 1.05, level.gain.value * .54)
    wind.connect(filter).connect(level).connect(layer)
    start(wind)
    this.selected = index
  }

  setVolume(value: number) {
    this.master.gain.setTargetAtTime(value * .75, this.ctx.currentTime, .08)
  }

  async play(index: number, volume: number) {
    window.clearTimeout(this.suspendTimer)
    const resumed = this.ctx.resume()
    if (index !== this.selected) this.compose(index)
    this.setVolume(volume)
    await resumed
  }

  pause() {
    this.setVolume(0)
    this.suspendTimer = window.setTimeout(() => void this.ctx.suspend(), 650)
  }

  close() {
    window.clearTimeout(this.suspendTimer)
    void this.ctx.close()
  }
}
