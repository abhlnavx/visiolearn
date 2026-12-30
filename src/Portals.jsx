import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Check, Copy, Mic, MicOff, Plus, Radio, Square, Play, Send, BookOpen, Users, Trash2 } from 'lucide-react'
import { fetchRoom, generateSpec, getRoom, getStatus, offlineSpec, readStore, sendRoom, watchRoom, writeStore } from './engine'
import { useSpeechRecognition } from './hooks/useSpeechRecognition'
import { Revision, Visual } from './Visual'
import { LivePresentation } from './LivePresentation'

function useProvider() {
  const [configured, setConfigured] = useState(false)
  useEffect(() => { getStatus().then(s => setConfigured(Boolean(s.configured))) }, [])
  return configured
}
function Status({ ai, offline, setOffline }) {
  return <div className="provider-status"><span className="status-dot"/>{ai && !offline?'AI provider ready':'Offline demonstration'}
    {ai && <label><input type="checkbox" checked={offline} onChange={e => setOffline(e.target.checked)}/> Use offline</label>}
  </div>
}
function makeCode() {
  return crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase()
}
function newRoom(title, type) { return { code: makeCode(), title, type, status: 'ready', transcript: [], resources: [], shared: null, updatedAt: Date.now() } }
function roomCount(code) {
  let count = 0
  const prefix = 'visiolearn:presence:' + code + ':'
  for (let i=0;i<localStorage.length;i++) {
    const key=localStorage.key(i)
    if (key?.startsWith(prefix) && Date.now()-Number(localStorage.getItem(key)) < 15000) count++
  }
  return count
}
function WorkspaceHeading({ kicker, title, description, children }) {
  return <div className="workspace-heading"><div><div className="eyebrow"><span className="dash"/>{kicker}</div><h1>{title}</h1><p>{description}</p></div>{children}</div>
}
function Canvas({ spec, children }) {
  return <section className="work-panel"><div className="canvas-head"><span>VISUAL CANVAS</span>{spec && <span>{spec.source === 'ai'?'AI GENERATED':spec.source==='draft'?'OFFLINE DRAFT':'OFFLINE MODEL'}</span>}</div>
    <Visual key={spec?.title} spec={spec}/>{spec && <p className="canvas-summary">{spec.summary}</p>}
    {spec?.uncertainty && <p className="notice">Uncertainty · {spec.uncertainty}</p>}{children}</section>
}
export function Studio({ speaker = false }) {
  const [rooms, setRooms] = useState(() => readStore(speaker?'speaker-rooms':'teacher-rooms', []))
  const [room, setRoom] = useState(null)
  const roomRef = useRef(null)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [preview, setPreview] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [offline, setOffline] = useState(false)
  const [count, setCount] = useState(0)
  const [copied, setCopied] = useState(false)
  const [revision, setRevision] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState('')
  const [presenting,setPresenting]=useState(false)
  const [paused,setPaused]=useState(false)
  const [progress,setProgress]=useState(0)
  const [sharedBackend,setSharedBackend]=useState(false)
  const presentingRef=useRef(false)
  const pausedRef=useRef(false)
  const generateRef=useRef(null)
  const requestId = useRef(0)
  const ai = useProvider()
  const updateRoom = next => { roomRef.current=next; setRoom(next); sendRoom(next) }
  const saveList = next => { setRooms(next); writeStore(speaker?'speaker-rooms':'teacher-rooms',next) }
  const create = e => {
    e.preventDefault()
    if (!name.trim()) return
    requestId.current++; setBusy(false); speech.stop()
    const next = newRoom(name.trim(), speaker?'speaker':'teacher')
    updateRoom(next); saveList([next.code,...rooms]); setName(''); setPreview(null); setError(''); setRevision(false)
  }
  const selectRoom = code => {
    if (roomRef.current?.status === 'live') return
    requestId.current++; setBusy(false); speech.stop()
    const next=getRoom(code)
    if (next) { roomRef.current=next; setRoom(next); setPreview(next.resources?.[0] || next.shared); setRevision(false); setError(''); setEditing(false) }
  }
  const generate = async (input,options={}) => {
    const clean=input.trim()
    if (!clean || !roomRef.current) return
    const id=++requestId.current
    const current=roomRef.current
    if (current.status === 'ended') return
    const context=options.spoken || options.interim ? [...(current.transcript || []).slice(-2),clean].join(' ').slice(-8000) : clean
    if (current.status === 'live' && !options.interim) updateRoom({...current, liveCaption:'', transcript:[...current.transcript,clean].slice(-300)})
    if (!preview && ai && !offline) setPreview({...offlineSpec(clean),source:'draft'})
    setBusy(true); setError('');setProgress(0)
    try {
      const spec=await generateSpec(context,'Intermediate',!offline,n=>{if (id===requestId.current) setProgress(n)})
      if (id===requestId.current) {
        setPreview(spec)
        const latest=roomRef.current
        const resources=[spec,...(latest.resources || []).filter(r => r.title!==spec.title)].slice(0,30)
        updateRoom({...latest,resources,...(presentingRef.current && !pausedRef.current?{shared:spec}:{})})
      }
    } catch (err) { if (id===requestId.current) setError(err.message) }
    finally { if (id===requestId.current) setBusy(false) }
  }
  const speech = useSpeechRecognition(line=>generate(line,{spoken:true}))
  useEffect(()=>{generateRef.current=generate})
  useEffect(()=>{
    const timer=setTimeout(()=>{
      const current=roomRef.current
      if (!current || current.status!=='live' || current.liveCaption===speech.interim) return
      const next={...current,liveCaption:speech.interim}
      roomRef.current=next;setRoom(next);sendRoom(next)
    },450)
    return ()=>clearTimeout(timer)
  },[speech.interim])
  useEffect(()=>{
    if (!speech.listening || speech.interim.trim().split(/\s+/).length<6) return
    const timer=setTimeout(()=>{void generateRef.current?.(speech.interim,{interim:true})},1400)
    return ()=>clearTimeout(timer)
  },[speech.interim,speech.listening])
  useEffect(()=>{
    getStatus().then(s=>setSharedBackend(Boolean(s.shared)))
    const syncError=e=>setError(e.detail)
    window.addEventListener('visiolearn:sync-error',syncError)
    return ()=>window.removeEventListener('visiolearn:sync-error',syncError)
  },[])
  const closePresentation=useCallback(()=>{presentingRef.current=false;setPresenting(false)},[])
  const changePaused=next=>{
    const value=typeof next==='function'?next(pausedRef.current):next
    pausedRef.current=value;setPaused(value)
    if (!value && roomRef.current && preview && preview.source!=='draft') updateRoom({...roomRef.current,shared:preview})
  }
  const openPresentation=()=>{
    if (!roomRef.current) return
    if (roomRef.current.status==='ready') updateRoom({...roomRef.current,status:'live',...(preview && preview.source!=='draft'?{shared:preview}:{})})
    else if (preview && preview.source!=='draft') updateRoom({...roomRef.current,shared:preview})
    presentingRef.current=true;pausedRef.current=false
    flushSync(()=>{setPaused(false);setPresenting(true)})
    const board=document.querySelector('.live-board')
    if (board?.requestFullscreen) void board.requestFullscreen().catch(()=>{})
  }
  const start = () => {
    if (!roomRef.current) return
    updateRoom({...roomRef.current,status:'live'})
  }
  const end = () => {
    closePresentation()
    speech.stop(); requestId.current++; setBusy(false)
    if (roomRef.current) updateRoom({...roomRef.current,status:'ended'})
  }
  useEffect(() => {
    const cleanup = () => {
      const r=roomRef.current
      if (r?.status==='live') { const ended={...r,status:'ended'}; roomRef.current=ended; sendRoom(ended) }
    }
    window.addEventListener('pagehide',cleanup)
    return () => { window.removeEventListener('pagehide',cleanup); cleanup() }
  }, [])
  useEffect(() => {
    if (!room?.code) return
    const refresh=() => setCount(roomCount(room.code))
    refresh(); const timer=setInterval(refresh,3000)
    return () => clearInterval(timer)
  }, [room?.code])
  const copy = async () => {
    const url=location.origin + '/classroom?code=' + room.code
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false),2000) }
    catch { setError('Copy the session link shown below.') }
  }
  return <>
    <WorkspaceHeading kicker={speaker?'INDEPENDENT / SPEAKER':'ENTERPRISE / TEACHER'} title={speaker?'Speaker studio':'Teacher studio'}
      description={speaker?'Build a visual talk and share your session with learners.':'Manage classrooms and guide a live visual lesson.'}>
      <Status ai={ai} offline={offline} setOffline={setOffline}/>
    </WorkspaceHeading>
    <div className="studio-toolbar">
      <form className="inline-form" onSubmit={create}><label className="sr-only" htmlFor="room-name">{speaker?'Talk title':'Classroom name'}</label>
        <input id="room-name" placeholder={speaker?'New talk title':'New classroom name'} value={name} maxLength={80} onChange={e => setName(e.target.value)} required disabled={room?.status==='live'}/>
        <button className="button primary" disabled={room?.status==='live'}><Plus size={16}/> Create</button></form>
      {rooms.length > 0 && <label className="room-select">Saved {speaker?'talks':'classrooms'}<select value={room?.code || ''} disabled={room?.status==='live'} onChange={e => selectRoom(e.target.value)}>
        <option value="" disabled>Select a session</option>{rooms.map(code => { const r=getRoom(code); return r && <option key={code} value={code}>{r.title} · {code}</option> })}</select></label>}
    </div>
    {room ? <>
      <div className="session-bar"><div><span className={'session-badge '+room.status}><i/>{room.status}</span><h2>{room.title}</h2></div>
        <div className="session-meta"><span><Users size={16}/> {count} connected</span><strong>Code {room.code}</strong>
          <button className="icon-button" onClick={copy} aria-label="Copy session link">{copied?<Check size={17}/>:<Copy size={17}/>}</button></div></div>
      <p className="small-note">Session link <Link to={'/classroom?code='+room.code} target="_blank" rel="noreferrer">{location.origin}/classroom?code={room.code}</Link> · {sharedBackend?'Shared storage enabled.':'Same browser and device only.'}</p>
      {room.status!=='live' && <div className="manage-actions">
        {editing ? <form className="inline-form" onSubmit={e => {e.preventDefault(); if(editName.trim()){updateRoom({...roomRef.current,title:editName.trim()});setEditing(false)}}}>
          <input aria-label="Session name" value={editName} maxLength={80} required onChange={e => setEditName(e.target.value)}/>
          <button className="button outline">Save name</button><button type="button" className="text-button" onClick={() => setEditing(false)}>Cancel</button></form>
          : <><button className="text-button" onClick={() => {setEditName(room.title);setEditing(true)}}>Rename session</button>
            <button className="text-button" onClick={() => {requestId.current++;setBusy(false);saveList(rooms.filter(c => c!==room.code));roomRef.current=null;setRoom(null);setPreview(null)}}>Remove from list</button></>}
      </div>}
      <div className="studio-actions">
        {!speaker && room.status!=='ended' && <button className="button primary" onClick={openPresentation}>Start live presentation <Play size={16}/></button>}
        {room.status==='ready' && <button className="button primary" onClick={start}><Play size={16}/> Start live session</button>}
        {room.status==='live' && <><button className="button primary" onClick={speech.listening || speech.starting?speech.stop:speech.start} disabled={!speech.supported}>{speech.listening || speech.starting?<MicOff size={16}/>:<Mic size={16}/>} {speech.starting?'Cancel microphone start':speech.listening?'Stop microphone':'Start microphone'}</button>
          <button className="button outline" onClick={end}><Square size={15}/> End session</button></>}
        {room.status==='ended' && <button className="button outline" onClick={() => {const next=newRoom(room.title,room.type); updateRoom(next); saveList([next.code,...rooms]);setPreview(null)}}><Plus size={16}/> Start another session</button>}
      </div>
      {(!speech.supported || speech.error) && <p className="notice">{speech.error || 'Speech recognition is unavailable in this browser. Type a lesson below.'}</p>}
      {error && <p className="notice">{error}</p>}
      <div className="studio-grid">
        <div><Canvas spec={preview}>
          <div className="panel-actions"><button className="button primary" disabled={!preview || preview.source==='draft' || room.status!=='live' || busy} onClick={() => updateRoom({...roomRef.current,shared:preview})}><Send size={16}/> Share visual</button>
            {room.shared && room.status==='live' && <button className="button outline" onClick={() => updateRoom({...roomRef.current,shared:null})}>Hide from students</button>}
            {room.shared && <span className="small-note">A visual is shared with students</span>}</div>
        </Canvas>
          <div className="work-panel revision-panel"><button className="text-button" onClick={() => setRevision(!revision)}><BookOpen size={16}/> {revision?'Hide':'View'} revision material</button>
            {revision && <Revision key={preview?.title} spec={preview}/>}</div>
          {!!room.resources?.length && <section className="work-panel revision-panel"><h3>Generated resources</h3>
            <div className="resource-list">{room.resources.map(r => <button key={r.title} className={preview?.title===r.title?'active':''} onClick={() => setPreview(r)}>{r.title}</button>)}</div></section>}
        </div>
        <section className="work-panel transcript-panel"><div className="canvas-head"><span>TEACHING DESK</span><Radio size={15}/></div>
          <h3>Generate a preview</h3><p>Speak during a live session or enter an explanation below.</p>
          <form onSubmit={e => {e.preventDefault(); generate(text); setText('')}}><label htmlFor="lesson-text">Lesson topic or explanation</label>
            <textarea id="lesson-text" value={text} onChange={e => setText(e.target.value)} maxLength={8000} placeholder="Explain how a CPU processes instructions…" disabled={room.status==='ended'} required/>
            <button className="button primary" disabled={busy || !text.trim() || room.status==='ended'}>{busy?'Generating…':'Generate preview'} <ArrowRight size={16}/></button></form>
          <div className="transcript-log"><h4>Live transcript</h4>
            {room.transcript.length===0?<p className="muted">Live words will appear here when you start teaching.</p>:room.transcript.map((l,i) => <p key={i}>{l}</p>)}
            {speech.interim && <p className="muted">{speech.interim}</p>}</div>
        </section>
      </div>
      {presenting && <LivePresentation spec={preview} resources={room.resources} transcript={room.transcript} speech={speech}
        busy={busy} progress={progress} error={error} paused={paused} setPaused={changePaused}
        onSelect={spec=>{setPreview(spec);if (!pausedRef.current) updateRoom({...roomRef.current,shared:spec})}}
        onGenerate={generate} onClose={closePresentation}/>}
    </> : <div className="empty-workspace"><BookOpen size={35}/><h2>{speaker?'Create your first talk':'Create a classroom'}</h2><p>Enter a name above to open the teaching desk and generate a session code.</p>
      {rooms.length>0 && <button className="button outline" onClick={() => selectRoom(rooms[0])}>Open most recent session <ArrowRight size={16}/></button>}</div>}
  </>
}

function rememberLesson(key, spec) {
  const saved=readStore(key,[])
  const id=spec.title + '|' + spec.summary
  const next=[{id,spec,date:Date.now()},...saved.filter(s => s.id!==id)].slice(0,30)
  writeStore(key,next)
  return next
}
export function Classroom() {
  const [params] = useSearchParams()
  const initial=(params.get('code') || '').toUpperCase()
  const [code, setCode] = useState(initial)
  const [room, setRoom] = useState(() => initial ? getRoom(initial) : null)
  const [error, setError] = useState('')
  const [sharedBackend,setSharedBackend]=useState(false)
  const history = readStore('student-history',[])
  const [selected, setSelected] = useState(null)
  const [tab, setTab] = useState('Live lesson')
  const lastSaved = useRef('')
  useEffect(()=>{
    let active=true
    getStatus().then(s=>{if(active)setSharedBackend(Boolean(s.shared))})
    if (initial) fetchRoom(initial).then(found=>{if(active && found)setRoom(found)}).catch(err=>{if(active)setError(err.message)})
    return ()=>{active=false}
  },[initial])
  useEffect(() => {
    if (!room?.code) return
    const roomCode=room.code
    const id=Math.random().toString(36).slice(2)
    const key='visiolearn:presence:' + roomCode + ':' + id
    const pulse=() => localStorage.setItem(key,String(Date.now()))
    const leave=() => localStorage.removeItem(key)
    pulse()
    const timer=setInterval(pulse,5000)
    window.addEventListener('pagehide',leave)
    const unsubscribe=watchRoom(roomCode,setRoom)
    return () => {clearInterval(timer);leave();unsubscribe();window.removeEventListener('pagehide',leave)}
  }, [room?.code])
  useEffect(() => {
    if (!room?.shared) return
    const id=room.shared.title+'|'+room.shared.summary
    if (lastSaved.current===id) return
    lastSaved.current=id
    rememberLesson('student-history',room.shared)
  }, [room?.shared])
  const join = async e => {
    e.preventDefault()
    try {
      const found=await fetchRoom(code.trim().toUpperCase())
      if (!found) {setError('Classroom not found. Check the session code.');return}
      setRoom(found); setError(''); setTab('Live lesson'); setSelected(null);lastSaved.current=''
    } catch(err) {setError(err.message)}
  }
  return <>
    <WorkspaceHeading kicker="ENTERPRISE / STUDENT" title="Student classroom" description="Follow a teacher’s shared visuals and revisit your lessons."/>
    <div className="tabs workspace-tabs">{['Live lesson','Lesson library'].map(t => <button key={t} className={tab===t?'selected':''} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab==='Live lesson' && <>
      {!room ? <section className="join-panel"><Radio size={32}/><h2>Join a classroom</h2><p>Enter the code from your teacher. {sharedBackend?'Shared classrooms are enabled.':'Local mode connects tabs in the same browser on this device.'}</p>
        <form className="inline-form" onSubmit={join}><label className="sr-only" htmlFor="join-code">Classroom code</label><input id="join-code" placeholder="Classroom code" value={code} onChange={e => setCode(e.target.value.toUpperCase())} required maxLength={12}/>
          <button className="button primary">Join classroom <ArrowRight size={16}/></button></form>{error && <p className="notice">{error}</p>}</section>
        : <>
          <div className="session-bar"><div><span className={'session-badge '+room.status}><i/>{room.status}</span><h2>{room.title}</h2></div>
            <button className="button outline" onClick={() => {setRoom(null);setCode('');lastSaved.current=''}}>Leave classroom</button></div>
          <div className="studio-grid"><div><Canvas spec={room.shared}/>
            <section className="work-panel revision-panel"><h3>Revision material</h3><Revision key={room.shared?.title} spec={room.shared}/></section></div>
            <section className="work-panel transcript-panel"><div className="canvas-head"><span>LIVE TRANSCRIPT</span><Radio size={15}/></div>
              {room.status==='ended' && <p className="notice">This session has ended. Shared resources remain available.</p>}
              {room.transcript.length ? room.transcript.map((line,i) => <p key={i}>{line}</p>) : <p className="muted">Waiting for the teacher’s explanation.</p>}
              {room.liveCaption && <p className="muted" aria-live="polite">{room.liveCaption}</p>}</section></div>
        </>}
    </>}
    {tab==='Lesson library' && <section><h2 className="subheading">Previous lessons</h2>
      {history.length===0?<p className="muted">Shared lessons will be saved here automatically.</p>:<div className="history-list">{history.map(item => <button key={item.id} className={selected?.id===item.id?'active':''} onClick={() => setSelected(item)}><span>{item.spec.title}</span><small>{new Date(item.date).toLocaleDateString()}</small></button>)}</div>}
      {selected && <div className="library-detail"><Canvas spec={selected.spec}/><section className="work-panel revision-panel"><Revision key={selected.id} spec={selected.spec}/></section></div>}
    </section>}
  </>
}
export function Learner() {
  const ai=useProvider()
  const [offline,setOffline]=useState(false)
  const [input,setInput]=useState('')
  const [level,setLevel]=useState('Intermediate')
  const [spec,setSpec]=useState(null)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [history,setHistory]=useState(() => readStore('learner-history',[]))
  const [saved,setSaved]=useState(false)
  const [view,setView]=useState('Explore')
  const submit=async e => {
    e.preventDefault()
    if (!input.trim()) return
    setBusy(true);setError('')
    try {setSpec(await generateSpec(input,level,!offline));setSaved(false)}
    catch(err) {setError(err.message)}
    finally {setBusy(false)}
  }
  return <>
    <WorkspaceHeading kicker="INDIVIDUAL / LEARNER" title="Personal learning" description="Start with a question. Build a visual understanding at your own pace."><Status ai={ai} offline={offline} setOffline={setOffline}/></WorkspaceHeading>
    <div className="tabs workspace-tabs">{['Explore','Saved sessions'].map(t => <button key={t} className={view===t?'selected':''} onClick={() => setView(t)}>{t}</button>)}</div>
    {view==='Explore' ? <>
      <form className="query-panel" onSubmit={submit}><label htmlFor="question">What would you like to understand?</label>
        <textarea id="question" value={input} onChange={e => setInput(e.target.value)} maxLength={8000} placeholder="Ask about any topic or question…" required/>
        <div className="query-actions"><label>Explanation level <select value={level} onChange={e => setLevel(e.target.value)}>{['Beginner','Intermediate','Advanced'].map(l => <option key={l}>{l}</option>)}</select></label>
          <button className="button primary" disabled={busy || !input.trim()}>{busy?'Generating…':'Generate explanation'} <ArrowRight size={16}/></button></div>
        {error && <p className="notice">{error}</p>}
      </form>
      {spec && <div className="library-detail"><Canvas spec={spec}><div className="panel-actions"><button className="button outline" disabled={saved} onClick={() => {setHistory(rememberLesson('learner-history',spec));setSaved(true)}}>{saved?<Check size={16}/>:<Plus size={16}/>} {saved?'Saved':'Save session'}</button></div></Canvas>
        <section className="work-panel revision-panel"><h3>Revision material</h3><Revision key={spec.title} spec={spec}/></section></div>}
    </> : <section><h2 className="subheading">Saved sessions</h2>
      {history.length===0?<p className="muted">Save an explanation from Explore to keep it here.</p>:<div className="history-list">{history.map(item => <div className="history-row" key={item.id}><button onClick={() => {setSpec(item.spec);setSaved(true);setView('Explore')}}><span>{item.spec.title}</span><small>{new Date(item.date).toLocaleDateString()}</small></button>
        <button className="icon-button" aria-label={'Remove '+item.spec.title} onClick={() => {const next=history.filter(h => h.id!==item.id);setHistory(next);writeStore('learner-history',next)}}><Trash2 size={16}/></button></div>)}</div>}
    </section>}
  </>
}
