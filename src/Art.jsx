import { useId, useMemo, useState, useEffect, useRef } from 'react'
import { Pause, Play } from 'lucide-react'

export function Brand({ light = false }) {
  return <span className={'brand-mark ' + (light ? 'light' : '')}>
    <img className="brand-logo" src="/visiolearn-mark.svg" alt="" aria-hidden="true"/>
    <span>visio<span className="brand-weight">learn</span><i>.</i></span>
  </span>
}
function project(x, y, z) {
  const a = -0.38, b = 0.27
  const yy = y * Math.cos(a) - z * Math.sin(a)
  const zz = y * Math.sin(a) + z * Math.cos(a)
  const xx = x * Math.cos(b) - yy * Math.sin(b)
  const yyy = x * Math.sin(b) + yy * Math.cos(b)
  const p = 1 / (1 - zz / 750)
  return [388 + xx * p, 244 + yyy * p]
}
function line(points) {
  return points.map(([x,y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ')
}
function sphereLines() {
  const paths = []
  for (let lat = -75; lat <= 75; lat += 7.5) {
    const t = lat * Math.PI / 180
    paths.push(line(Array.from({length: 101}, (_,i) => {
      const u = i / 100 * Math.PI * 2
      return project(139 * Math.cos(t) * Math.cos(u), 139 * Math.sin(t), 139 * Math.cos(t) * Math.sin(u))
    })))
  }
  for (let lon = 0; lon < 180; lon += 7.5) {
    const u = lon * Math.PI / 180
    paths.push(line(Array.from({length: 101}, (_,i) => {
      const t = i / 100 * Math.PI * 2
      return project(139 * Math.cos(t) * Math.cos(u), 139 * Math.sin(t), 139 * Math.cos(t) * Math.sin(u))
    })))
  }
  return paths
}
export function OrbArt({ active = false }) {
  const id = useId().replace(/:/g, '')
  const paths = useMemo(() => sphereLines(), [])
  const wave = line(Array.from({length: 220}, (_,i) => {
    const x = 22 + i * 0.88
    const envelope = Math.sin(i / 219 * Math.PI) ** 1.4
    return [x, 246 + Math.sin(i * 0.34) * 33 * envelope + Math.sin(i * 0.13) * 12 * envelope]
  }))
  return <svg className={'orb-art ' + (active ? 'orb-active' : '')} viewBox="0 0 640 470" role="img" aria-label="A spoken waveform transforms into an intricate orange wireframe sphere">
    <defs>
      <pattern id={id+'grid'} width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#82796b" strokeOpacity=".19" strokeWidth=".7"/></pattern>
      <radialGradient id={id+'halo'}><stop stopColor="#f77832" stopOpacity=".24"/><stop offset="1" stopColor="#f77832" stopOpacity="0"/></radialGradient>
      <linearGradient id={id+'wire'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffb472"/><stop offset=".48" stopColor="#ff7335"/><stop offset="1" stopColor="#a63c1b"/></linearGradient>
    </defs>
    <rect width="640" height="470" fill={'url(#'+id+'grid)'}/>
    <circle cx="388" cy="244" r="205" fill={'url(#'+id+'halo)'}/>
    <g fill="none" stroke="#b9a38d" strokeOpacity=".45" strokeWidth=".8">
      <circle cx="388" cy="244" r="166" strokeDasharray="2 5"/>
      <ellipse cx="388" cy="244" rx="184" ry="65" transform="rotate(-24 388 244)"/>
      <path d="M388 60v15m0 337v15M204 244h14m338 0h15"/>
    </g>
    <path d="M22 246H221" stroke="#e8945e" strokeOpacity=".42" strokeDasharray="3 4"/>
    <path d={wave} fill="none" stroke="#ff9a53" strokeWidth="2.2" strokeLinecap="round"/>
    <g fill="none" stroke={'url(#'+id+'wire)'} strokeWidth="1.05" opacity=".94">{paths.map((d,i) => <path key={i} d={d}/>)}</g>
    <g fill="#ffb57c"><circle cx="237" cy="246" r="3"/><circle cx="536" cy="183" r="3.5"/><circle cx="316" cy="100" r="3"/></g>
    <g className="art-label" fill="#c0aa94" fontSize="10" letterSpacing="1.5">
      <text x="24" y="191">VOICE INPUT</text><text x="430" y="432">CONCEPT MODEL / 01</text>
    </g>
    <path d="M28 198v15m490 201l15-18h38" stroke="#bd9d80" strokeWidth=".8" fill="none"/>
  </svg>
}
export function HeroArt() {
  const video = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.current?.play().catch(() => {})
    }
  }, [])
  const toggle = () => {
    if (!video.current) return
    if (video.current.paused) video.current.play().catch(() => setFailed(true))
    else video.current.pause()
  }
  return <div className="hero-art">
    <div className="art-top"><span><b className="signal-dot"/> VISUAL STUDIO</span><span>MOTION STUDY / 01</span></div>
    {failed ? <OrbArt/> : <video ref={video} className="hero-video" src="/visual-studio.mp4" muted loop playsInline
      aria-label="Animated waveform transforming into a rotating wireframe concept model"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)}/>}
    <div className="art-bottom">
      <div className="art-caption"><span>VISUAL EXPLAINER</span><strong>From voice to concept</strong></div>
      {!failed && <button type="button" className="art-play" onClick={toggle} aria-label={playing ? 'Pause animation' : 'Play animation'}>{playing ? <Pause size={17}/> : <Play size={17} fill="currentColor"/>}</button>}
    </div>
  </div>
}
