import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, LayoutGroup, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUpRight, Menu, X } from 'lucide-react'
import { Brand } from './Art'
import { Visual } from './Visual'
import { offlineSpec } from './engine'
import { MagneticAction, PortalIllustration, SignalWave, TiltMark } from './MotionKit'
import { PerspectiveSection, TeachingScenarios, FoundersSection, MakingSection } from './EditorialSections'
import './Landing.css'

const portals=[
  {path:'/classroom',title:'Student classroom',label:'ENTERPRISE STUDENT',desc:'Follow a shared lesson, keep the visual in view and return to its study materials when you need them.'},
  {path:'/studio/teacher',title:'Teacher studio',label:'ENTERPRISE TEACHER',desc:'Speak or type an explanation, review its visual and guide your class through the lesson.'},
  {path:'/studio/speaker',title:'Speaker studio',label:'INDEPENDENT SPEAKER',desc:'Shape a presentation around a sequence of visuals and keep your audience focused on the current idea.'},
  {path:'/learn',title:'Personal learning',label:'INDIVIDUAL LEARNER',desc:'Work through a question at your own pace and collect notes, flashcards and practice questions for later.'},
]
const examples=[
  ['Biology','Explain photosynthesis'],
  ['Computing','Explain how a CPU processes instructions'],
  ['History','Explain the French Revolution'],
  ['Mathematics','Explain quadratic equations'],
  ['Physics','Explain electromagnetic induction'],
]
const steps=[
  ['Listen','Speak into the microphone or type an explanation. The words become the starting point for the lesson.'],
  ['Understand','Find the central idea and its relationships. A process needs a different structure from a comparison.'],
  ['Visualize','Review the resulting diagram, graph or timeline and use it to guide the explanation.'],
  ['Revise','Return to the lesson’s notes, flashcards and quiz to check understanding after the discussion.'],
]
const heroWords=[['teach','live.'],['learn','today.'],['explain','clearly.']]
function Reveal({children,className='',delay=0}) {
  const reduce=useReducedMotion()
  return <motion.div className={className} initial={reduce?false:{opacity:0,y:32,filter:'blur(5px)'}}
    whileInView={{opacity:1,y:0,filter:'blur(0px)'}} viewport={{once:true,amount:.12}}
    transition={{duration:.75,delay:reduce?0:delay,ease:[.22,1,.36,1]}}>{children}</motion.div>
}
function LandingHeader({profile,openAccount}) {
  const [menu,setMenu]=useState(false)
  const {scrollYProgress}=useScroll()
  return <header className="landing-header"><div className="landing-nav">
    <a className="landing-brand" href="#top" aria-label="VisioLearn home" onClick={()=>setMenu(false)}><Brand/></a>
    <nav className={menu?'landing-links open':'landing-links'} onClick={()=>setMenu(false)}>
      <a href="#method">How it works</a><a href="#library">Visual library</a><a href="#portals">Workspaces</a><a href="#team">Our team</a><a href="#making">How it was made</a>
    </nav>
    <div className="landing-nav-actions">
      <MagneticAction className="landing-account" onClick={openAccount}>{profile?'My account':'Sign in'} <ArrowUpRight size={16}/></MagneticAction>
      <button className="landing-menu" aria-label={menu?'Close navigation':'Open navigation'} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
    </div>
  </div><motion.div className="page-progress" style={{scaleX:scrollYProgress}}/></header>
}
function Hero({profile,enter}) {
  const ref=useRef(null)
  const reduce=useReducedMotion()
  const [word,setWord]=useState(0)
  const {scrollYProgress}=useScroll({target:ref,offset:['start start','end start']})
  const opacity=useTransform(scrollYProgress,[0,.7],[1,.15])
  const y=useTransform(scrollYProgress,[0,1],[0,-75])
  const filter=useTransform(scrollYProgress,[0,.8],['blur(0px)','blur(8px)'])
  useEffect(()=>{
    if(reduce)return
    const id=setInterval(()=>setWord(w=>(w+1)%heroWords.length),4200)
    return ()=>clearInterval(id)
  },[reduce])
  return <section className="landing-hero" ref={ref}>
    <div className="hero-wash"/>
    <motion.div className="landing-hero-content" style={reduce?{}:{opacity,y,filter}}>
      <h1>
        <motion.span className="hero-line" initial={reduce?false:{opacity:0,y:30,filter:'blur(9px)'}} animate={{opacity:1,y:0,filter:'blur(0px)'}}
          transition={{duration:.9,ease:[.22,1,.36,1]}}>See what you</motion.span>
        <span className="hero-line hero-line-two">
          <motion.span className="hero-words" layout="position" initial={reduce?false:{opacity:0,y:30,filter:'blur(9px)'}}
            animate={{opacity:1,y:0,filter:'blur(0px)'}} transition={{duration:.85,delay:.12,ease:[.22,1,.36,1]}}>
            <AnimatePresence mode="wait"><motion.span key={'head'+word} initial={reduce?false:{opacity:0,y:14,filter:'blur(6px)'}}
              animate={{opacity:1,y:0,filter:'blur(0px)'}} exit={reduce?{}:{opacity:0,y:-14,filter:'blur(6px)'}} transition={{duration:.3}}>{heroWords[word][0]}</motion.span></AnimatePresence>
            <TiltMark/>
            <AnimatePresence mode="wait"><motion.span key={'tail'+word} initial={reduce?false:{opacity:0,y:14,filter:'blur(6px)'}}
              animate={{opacity:1,y:0,filter:'blur(0px)'}} exit={reduce?{}:{opacity:0,y:-14,filter:'blur(6px)'}} transition={{duration:.3}}>{heroWords[word][1]}</motion.span></AnimatePresence>
          </motion.span>
        </span>
      </h1>
      <motion.p className="landing-tagline" initial={reduce?false:{opacity:0}} animate={{opacity:1}} transition={{delay:.25}}>A visual teaching studio for ideas that deserve a closer look.</motion.p>
      <motion.div className="landing-hero-actions" initial={reduce?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:.35,duration:.5}}>
        <MagneticAction className="landing-primary" onClick={enter}>{profile?'Explore workspaces':'Enter the studio'} <ArrowRight size={17}/></MagneticAction>
        <MagneticAction className="landing-outline" href="#method">See how it works <ArrowDown size={16}/></MagneticAction>
      </motion.div>
    </motion.div>
    <motion.a className="scroll-cue" href="#method" aria-label="Scroll to how it works" whileHover={reduce?{}:{scale:1.12}} whileTap={{scale:.92}}>
      <motion.span animate={reduce?{}:{y:[0,3,0]}} transition={{duration:1.8,repeat:Infinity,ease:'easeInOut'}}><ArrowDown size={17}/></motion.span></motion.a>
  </section>
}
function Method() {
  const [active,setActive]=useState(0)
  const reduce=useReducedMotion()
  const spec=offlineSpec(examples[[0,1,0,3][active]][1])
  return <section className="landing-section method-editorial" id="method">
    <Reveal><div className="section-overline"><span>01 / THE METHOD</span><span>VOICE TO VISUAL</span></div>
      <h2>From spoken words to<br/><span>visual understanding.</span></h2>
      <p className="section-description">Move from the first explanation to a visual you can examine together, then keep the material close for revision.</p></Reveal>
    <div className="method-feature">
    <LayoutGroup id="method-tabs"><div className="method-tabs">{steps.map(([title,desc],i)=><button key={title} onClick={()=>setActive(i)} aria-pressed={active===i} className={active===i?'active':''}>
        {active===i&&<motion.i className="method-active-rail" layoutId="rail" transition={{type:'spring',stiffness:380,damping:32}}/>}
        <span className="method-num">0{i+1}</span><span><strong>{title}</strong>{active===i&&<small>{desc}</small>}</span><ArrowUpRight size={17}/>
      </button>)}</div></LayoutGroup>
      <div className="method-display"><AnimatePresence mode="wait"><motion.div key={active}
        initial={reduce?false:{opacity:0,scale:.97,filter:'blur(4px)'}} animate={{opacity:1,scale:1,filter:'blur(0px)'}}
        exit={reduce?{}:{opacity:0,scale:.98}} transition={{duration:.25}}>
        {active===0?<div className="wave-display"><SignalWave/><p>Live speech transcription</p></div>
          :active===3?<div className="revision-display"><span>REVISION / 01</span><h3>Keep the lesson.</h3><p>Notes, flashcards and quizzes stay with the shared visual.</p></div>
          :<Visual spec={spec}/>}
      </motion.div></AnimatePresence></div>
    </div>
  </section>
}
function Library() {
  const [active,setActive]=useState(0)
  const reduce=useReducedMotion()
  const isMotion=active===examples.length
  const spec=isMotion?null:offlineSpec(examples[active][1])
  return <section className="landing-section library-editorial" id="library">
    <Reveal><div className="section-overline"><span>02 / VISUAL LIBRARY</span><span>MODEL PREVIEWS</span></div><h2>Ideas in shape.</h2>
      <p className="section-description">A small collection of visual studies. Switch subjects to see how a process, a timeline or a graph can give an explanation its shape.</p></Reveal>
    <LayoutGroup id="library-pills"><div className="library-pills">{[...examples.map(([label])=>label),'Motion study'].map((label,i)=><button key={label} aria-pressed={active===i} className={active===i?'active':''} onClick={()=>setActive(i)}>
      {active===i&&<motion.i className="pill-ink" layoutId="selected-pill" transition={{type:'spring',stiffness:380,damping:32}}/>}<span>{label}</span>
    </button>)}</div></LayoutGroup>
    <div className="library-stage"><AnimatePresence mode="wait"><motion.div key={spec?.title || 'motion'} initial={reduce?false:{opacity:0,y:12}}
      animate={{opacity:1,y:0}} exit={reduce?{}:{opacity:0,y:-8}} transition={{duration:.25}}>
      {isMotion?<><video className="library-motion" src="/signal-knot.mp4" controls playsInline muted/><p>Signal topology · A procedural motion study of a rotating filament.</p></>
        :<><Visual spec={spec}/><p>{spec.summary}</p></>}
    </motion.div></AnimatePresence></div>
  </section>
}
function PortalSection({openPortal}) {
  const reduce=useReducedMotion()
  return <section className="landing-section portal-editorial" id="portals">
    <Reveal><div className="section-overline"><span>03 / WORKSPACES</span><span>FOUR EXPERIENCES</span></div><h2>Choose your space.</h2><p className="section-description">A lesson looks different from the front of a classroom and from the student’s desk. Choose the workspace that fits the way you learn or teach.</p></Reveal>
    <div className="landing-portals">{portals.map(({path,title,label,desc},i)=><Reveal key={path} delay={i*.07}>
      <motion.button className="landing-portal" onClick={()=>openPortal(path)} initial="rest"
        animate="rest" whileHover={reduce?'rest':'hover'} whileFocus={reduce?'rest':'hover'} whileTap={reduce?{}:{scale:.985}}
        variants={{rest:{y:0},hover:{y:-5,transition:{type:'spring',stiffness:300,damping:22}}}}>
        <span className="portal-art"><PortalIllustration type={i} index={i}/></span>
        <span className="portal-card-label">{label}</span><strong>{title}</strong><small>{desc}</small><ArrowUpRight className="portal-card-arrow" size={21}/>
      </motion.button>
    </Reveal>)}</div>
  </section>
}
function AccessDialog({profile,close,signIn,signOut}) {
  const [email,setEmail]=useState('')
  useEffect(()=>{
    const key=e=>{if(e.key==='Escape')close()}
    window.addEventListener('keydown',key)
    const previous=document.body.style.overflow
    document.body.style.overflow='hidden'
    return ()=>{window.removeEventListener('keydown',key);document.body.style.overflow=previous}
  },[close])
  return <div className="access-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}>
    <motion.section className="access-dialog" role="dialog" aria-modal="true" aria-labelledby="access-title"
      initial={{opacity:0,y:16,scale:.97}} animate={{opacity:1,y:0,scale:1}} transition={{duration:.2}}>
      <button className="dialog-close" onClick={close} aria-label="Close sign in"><X size={20}/></button>
      <TiltMark/><h2 id="access-title">{profile?'Your account':'Sign in'}</h2>
      {profile?<><p>{profile.email}</p><button className="landing-primary" onClick={signOut}>Sign out <ArrowRight size={17}/></button></>
        :<form onSubmit={e=>{e.preventDefault();if(email.trim())signIn(email.trim())}}>
          <label htmlFor="access-email">Email address</label><input id="access-email" type="email" autoFocus required placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/>
          <button className="landing-primary">Continue to studio <ArrowRight size={17}/></button>
          <small>Demo access is stored in this browser session.</small>
        </form>}
    </motion.section>
  </div>
}
export function Landing({profile,saveProfile}) {
  const navigate=useNavigate()
  const location=useLocation()
  const [dialog,setDialog]=useState(false)
  const [destination,setDestination]=useState(null)
  const openAccount=()=>{setDestination(null);setDialog(true)}
  const enter=()=>{if(profile)document.getElementById('portals')?.scrollIntoView({behavior:'smooth'});else openAccount()}
  const openPortal=path=>{if(profile)navigate(path);else {setDestination(path);setDialog(true)}}
  const signIn=email=>{
    saveProfile({email});setDialog(false)
    const from=destination || location.state?.from
    navigate(typeof from==='string'&&from.startsWith('/')&&!from.startsWith('//')?from:'/',{replace:true})
  }
  const signOut=()=>{saveProfile(null);setDialog(false);navigate('/login',{replace:true})}
  return <div className="landing-site" id="top">
    <LandingHeader profile={profile} openAccount={openAccount}/>
    <main><Hero profile={profile} enter={enter}/><PerspectiveSection/><Method/><Library/><TeachingScenarios/><PortalSection openPortal={openPortal}/><FoundersSection/><MakingSection/></main>
    <footer className="landing-footer"><Brand/><span>Built for the moment an idea clicks.</span>
      <a href="#top">Back to top <ArrowUpRight size={15}/></a></footer>
    <a className="studio-edge" href="#top" aria-label="Back to top">VL <span>STUDIO</span></a>
    {dialog&&<AccessDialog profile={profile} close={()=>setDialog(false)} signIn={signIn} signOut={signOut}/>}
  </div>
}
