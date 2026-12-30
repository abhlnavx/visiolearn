import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Captions, Maximize2, Mic, MicOff, Pause, Play, X } from 'lucide-react'
import { Visual } from './Visual'
import './LivePresentation.css'

export function LivePresentation({spec,resources,transcript,speech,busy,progress,error,paused,setPaused,onSelect,onGenerate,onClose}) {
  const stage=useRef(null)
  const entered=useRef(false)
  const [captions,setCaptions]=useState(true)
  const [shown,setShown]=useState(spec)
  const [input,setInput]=useState('')
  const list=resources || []
  const index=list.findIndex(r=>r.title===shown?.title)
  useEffect(()=>{
    const el=stage.current
    const change=()=>{
      if (document.fullscreenElement===el) entered.current=true
      else if (entered.current) onClose()
    }
    document.addEventListener('fullscreenchange',change)
    const previous=document.body.style.overflow
    document.body.style.overflow='hidden'
    return ()=>{
      document.removeEventListener('fullscreenchange',change)
      document.body.style.overflow=previous
      if (document.fullscreenElement===el) void document.exitFullscreen().catch(()=>{})
    }
  },[onClose])
  useEffect(()=>{
    if (!paused) {
      const frame=requestAnimationFrame(()=>setShown(spec))
      return ()=>cancelAnimationFrame(frame)
    }
  },[spec,paused])
  const choose=direction=>{
    const next=list[index+direction]
    if (!next) return
    setShown(next);onSelect(next)
  }
  useEffect(()=>{
    const key=e=>{
      if (['INPUT','TEXTAREA'].includes(e.target.tagName) || e.target.isContentEditable) return
      if (e.key==='Escape') onClose()
      if (e.key==='ArrowLeft') {e.preventDefault();choose(1)}
      if (e.key==='ArrowRight') {e.preventDefault();choose(-1)}
      if (e.code==='Space' && e.target===document.body) {e.preventDefault();setPaused(v=>!v)}
      if (e.key.toLowerCase()==='c') setCaptions(v=>!v)
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  })
  return <section className="live-board" ref={stage} role="dialog" aria-modal="true" aria-label="Live presentation">
    <header className="board-header"><div className="board-brand"><i/> LIVE PRESENTATION</div>
      <div className="board-status">{speech.listening?<Mic size={15}/>:<MicOff size={15}/>} {speech.listening?'Listening':'Mic off'}</div>
      <button onClick={onClose} aria-label="Exit presentation"><X size={19}/> Exit</button>
    </header>
    <div className="board-content">
      <div className="board-title"><span>VISUAL BLACKBOARD {paused?' / PAUSED':''}</span><h1>{shown?.title || 'Ready for your explanation'}</h1></div>
      <div className="board-visual"><Visual key={shown?.title} spec={shown}/></div>
      {shown?.summary && <p className="board-summary">{shown.summary}</p>}
      {shown?.uncertainty && <p className="board-progress">Uncertainty · {shown.uncertainty}</p>}
      {busy && <p className="board-progress" role="status">Preparing the next visual{progress?' · '+progress+' characters received':'…'}</p>}
      {(error || speech.error) && <p className="board-error">{error || speech.error}</p>}
      {captions && <div className="board-captions" aria-live="polite">{speech.interim || transcript?.at(-1) || 'Live captions will appear here.'}</div>}
      <form className="board-input" onSubmit={e=>{e.preventDefault();if(input.trim()){onGenerate(input);setInput('')}}}>
        <input aria-label="Type an explanation" placeholder="Type the next explanation…" value={input} onChange={e=>setInput(e.target.value)} maxLength={8000}/>
        <button disabled={!input.trim() || busy}>Generate</button>
      </form>
    </div>
    <footer className="board-controls">
      <button onClick={()=>choose(1)} disabled={index<0 || index>=list.length-1}><ArrowLeft size={17}/> Previous</button>
      <button onClick={()=>choose(-1)} disabled={index<=0}><ArrowRight size={17}/> Next</button>
      <button onClick={()=>setPaused(v=>!v)}>{paused?<Play size={17}/>:<Pause size={17}/>} {paused?'Resume':'Pause'}</button>
      <button aria-pressed={captions} onClick={()=>setCaptions(v=>!v)}><Captions size={17}/> Captions</button>
      <button disabled={!speech.supported} onClick={speech.listening || speech.starting?speech.stop:speech.start}>
        {speech.listening?<MicOff size={17}/>:<Mic size={17}/>} {speech.listening?'Stop mic':'Start mic'}</button>
      <span className="board-shortcuts"><Maximize2 size={14}/> ← → navigate · C captions · Esc exit</span>
    </footer>
  </section>
}
