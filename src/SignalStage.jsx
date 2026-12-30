import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import './SignalStage.css'

export function SignalStage({ entry = false }) {
  const video=useRef(null)
  const [playing,setPlaying]=useState(false)
  const [failed,setFailed]=useState(false)
  useEffect(()=>{
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) video.current?.play().catch(()=>{})
  },[])
  const toggle=()=>{
    if (!video.current) return
    if (video.current.paused) video.current.play().catch(()=>setFailed(true))
    else video.current.pause()
  }
  return <section className={'signal-stage '+(entry?'entry-stage':'home-stage')} aria-label="Visual intelligence motion study">
    <div className="stage-top"><span><i/> MOTION STUDY</span><span>FIG. 001</span></div>
    <div className="stage-media">
      {failed ? <div className="stage-fallback" aria-label="Motion study unavailable">VISIOLEARN / SIGNAL STUDY</div>
        : <video ref={video} src="/signal-knot.mp4" muted loop playsInline preload="auto"
          aria-label="A rotating orange filament sculpture on a dark coordinate grid"
          onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setFailed(true)}/>}
      <span className="stage-corner tl"/><span className="stage-corner tr"/><span className="stage-corner bl"/><span className="stage-corner br"/>
      <span className="stage-coordinate">X  02.48 / Y  08.16</span>
    </div>
    <div className="stage-bottom"><div><span>FORM / 001</span><strong>Signal topology</strong></div>
      {!failed && <button onClick={toggle} aria-label={playing?'Pause motion study':'Play motion study'}>{playing?<Pause size={17}/>:<Play size={17} fill="currentColor"/>}</button>}
    </div>
  </section>
}
