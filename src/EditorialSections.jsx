import { useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, AudioLines, Boxes, Code2, Layers3, MessageCircle, ScanEye } from 'lucide-react'
import './EditorialSections.css'

const principles = [
  { icon: MessageCircle, title: 'Start with the explanation', text: 'A teacher’s own words carry the context. Begin with what is being said, then look for the relationships worth making visible.' },
  { icon: ScanEye, title: 'Make the difficult part visible', text: 'A sequence can reveal a process. A timeline can clarify change. The right representation gives learners something specific to examine.' },
  { icon: Layers3, title: 'Leave room to revisit', text: 'The first explanation is rarely the last. Return to a visual, ask a different question and use the lesson’s notes or practice material to review.' },
]

function Enter({children, className='', delay=0}) {
  const reduce=useReducedMotion()
  return <motion.div className={className} initial={reduce?false:{opacity:0,y:25}}
    whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.12}}
    transition={{duration:.65,delay:reduce?0:delay,ease:[.22,1,.36,1]}}>{children}</motion.div>
}

export function PerspectiveSection() {
  const reduce=useReducedMotion()
  return <section className="editorial-section perspective-section" aria-labelledby="perspective-title">
    <Enter className="editorial-kicker"><span>THE VISIOLEARN PERSPECTIVE</span><span>01 / NOTES</span></Enter>
    <div className="perspective-intro">
      <Enter><h2 id="perspective-title">Understanding begins when an idea takes shape.</h2></Enter>
      <Enter delay={.12}><p>Some ideas are hard to hold in your head all at once. A moving charge, a cell dividing, a series of historical events. VisioLearn brings words and visuals together so a class can pause, inspect the details and build understanding step by step.</p></Enter>
    </div>
    <div className="principle-grid">{principles.map(({icon:Icon,title,text},i)=><Enter key={title} delay={i*.07} className="principle">
      <motion.div className="principle-icon" whileHover={reduce?{}:{rotate:-8,scale:1.08}}><Icon size={24} strokeWidth={1.6}/></motion.div>
      <span className="editorial-index">0{i+1}</span><h3>{title}</h3><p>{text}</p>
    </Enter>)}</div>
  </section>
}

const scenarios=[
  {title:'In a classroom',tag:'TEACHING',heading:'Give an explanation a shared reference.',text:'While introducing photosynthesis, a teacher can use a diagram to follow the inputs and outputs. Students can point to the same leaf, light and glucose labels as the discussion develops.',nodes:['Sunlight + water','Leaf processes','Glucose + oxygen']},
  {title:'During revision',tag:'STUDYING',heading:'Find the gap in your own understanding.',text:'A student revisiting a quadratic equation can connect its coefficients to the shape of a parabola, then use the accompanying questions to check what still needs practice.',nodes:['Equation','Graph','Practice question']},
  {title:'For an audience',tag:'PRESENTING',heading:'Guide people through one idea at a time.',text:'A speaker explaining a CPU’s instruction cycle can move through fetch, decode and execute in order. Each stage gives the audience a clear place to focus before the next one arrives.',nodes:['Fetch','Decode','Execute']},
]

export function TeachingScenarios() {
  const [active,setActive]=useState(0)
  const reduce=useReducedMotion()
  const item=scenarios[active]
  return <section className="editorial-section scenario-section" aria-labelledby="scenario-title">
    <Enter className="editorial-kicker"><span>IN PRACTICE</span><span>THREE LEARNING MOMENTS</span></Enter>
    <Enter><h2 id="scenario-title">Where the studio fits.</h2><p className="editorial-lead">Different settings call for different kinds of attention. Here are three ways a visual can support the conversation.</p></Enter>
    <div className="scenario-layout">
      <div className="scenario-tabs" aria-label="Learning scenarios">{scenarios.map((s,i)=><button key={s.title} type="button" aria-pressed={active===i} onClick={()=>setActive(i)}>
        <span>0{i+1}</span><strong>{s.title}</strong><ArrowUpRight size={18}/>
      </button>)}</div>
      <div className="scenario-panel"><AnimatePresence mode="wait"><motion.div key={active}
        initial={reduce?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={reduce?{}:{opacity:0,y:-8}} transition={{duration:.23}}>
        <span className="editorial-index">{item.tag} / EXAMPLE</span><h3>{item.heading}</h3><p>{item.text}</p>
        <div className="scenario-flow" aria-label={item.nodes.join(' then ')}>{item.nodes.map((node,i)=><motion.div key={node} className="scenario-node"
          initial={reduce?false:{opacity:0,scale:.94}} animate={{opacity:1,scale:1}} transition={{delay:reduce?0:i*.08,duration:.3}}>
          {i>0&&<ArrowDownRight size={15} aria-hidden="true"/>}<span>{node}</span>
        </motion.div>)}</div>
      </motion.div></AnimatePresence></div>
    </div>
  </section>
}

const founders=[
  {name:'Krishna',roles:['Founder','CPO'],hue:189},
  {name:'Bibhash',roles:['CTO','COO'],hue:207},
  {name:'Abhinav',roles:['CTO','CPO'],hue:236},
  {name:'Aakriti',roles:['CFO','COO'],hue:263},
  {name:'Pushpanjali',roles:['CEO','CMO'],hue:286},
]

function FounderArt({name,hue,index}) {
  const id=useId().replace(/:/g,'')
  const reduce=useReducedMotion()
  const curves=Array.from({length:16},(_,n)=>{
    const points=Array.from({length:101},(_,j)=>{
      const t=j/100*Math.PI*2
      const r=37+n*2.55+9*Math.sin(t*(3+index%3)+n*.13)
      return [120+Math.cos(t)*r*1.32,85+Math.sin(t)*r*.72]
    })
    return points.map(([x,y],j)=>(j?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ')+' Z'
  })
  return <motion.div className="founder-art" style={{'--founder-hue':hue}} initial="rest" animate="rest"
    whileHover={reduce?'rest':'hover'} whileFocus={reduce?'rest':'hover'} aria-hidden="true">
    <svg viewBox="0 0 240 170" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id={id} x1="0" x2="1" y1="0" y2="1"><stop stopColor={`hsl(${hue} 90% 77%)`}/><stop offset="1" stopColor={`hsl(${hue+35} 85% 52%)`}/></linearGradient></defs>
      <motion.g fill="none" stroke={`url(#${id})`} strokeWidth="1.15"
        variants={{rest:{rotate:0},hover:{rotate:index%2?8:-8,transition:{duration:.7}}}} style={{transformOrigin:'120px 85px'}}>
        {curves.map((d,n)=><motion.path key={n} d={d} opacity={.45+n*.034}
          variants={{rest:{pathLength:1},hover:{pathLength:[1,.75,1],transition:{duration:.65,delay:n*.012}}}}/>)}
      </motion.g>
    </svg>
    <span className="founder-initial">{name[0]}</span><span className="founder-art-number">0{index+1}</span>
  </motion.div>
}

export function FoundersSection() {
  return <section className="editorial-section founders-section" id="team" aria-labelledby="founders-title">
    <Enter className="editorial-kicker"><span>THE PEOPLE BEHIND VISIOLEARN</span><span>CO-FOUNDERS / 05</span></Enter>
    <Enter><h2 id="founders-title">Meet the founding team.</h2>
      <p className="editorial-lead">Five co-founders are building VisioLearn together, bringing product, technology, operations, finance, leadership and marketing into the same conversation.</p></Enter>
    <div className="founder-grid">{founders.map((f,i)=><Enter key={f.name} delay={i*.06} className="founder-card">
      <FounderArt name={f.name} hue={f.hue} index={i}/>
      <div className="founder-info"><span className="editorial-index">CO-FOUNDER</span><h3>{f.name}</h3>
        <div className="founder-roles">{f.roles.map(role=><span key={role}>{role}</span>)}</div>
      </div>
    </Enter>)}</div>
  </section>
}

const makingSteps=[
  {title:'Define the experience',label:'PRODUCT',icon:MessageCircle,text:'The starting point was a teaching moment: a spoken explanation that needs a visual reference. We shaped four workspaces around teachers, students, speakers and independent learners.'},
  {title:'Build the visual language',label:'DESIGN',icon:Layers3,text:'We created a shared visual identity and reusable diagrams for processes, timelines, comparisons and graphs. Motion helps show changes in focus while keeping the content readable.'},
  {title:'Connect input to visuals',label:'ENGINEERING',icon:AudioLines,text:'The studio accepts typed input or browser speech recognition where available. Structured lesson data feeds React visual components. An optional server-side provider can generate lessons when configured, with a labelled offline mode for the prototype.'},
  {title:'Bring lessons into a room',label:'PROTOTYPE',icon:Code2,text:'Classroom sessions share a visual and transcript between tabs using browser storage and BroadcastChannel. This prototype keeps sessions on the same browser and device. Cross-device synchronization needs a shared backend.'},
]

export function MakingSection() {
  const [active,setActive]=useState(0)
  const reduce=useReducedMotion()
  const current=makingSteps[active]
  const Icon=current.icon
  return <section className="editorial-section making-section" id="making" aria-labelledby="making-title">
    <Enter className="editorial-kicker"><span>BEHIND THE STUDIO</span><span>DESIGN / ENGINEERING</span></Enter>
    <Enter><h2 id="making-title">How it was made.</h2>
      <p className="editorial-lead">A look at the decisions and building blocks behind the VisioLearn prototype, from the first teaching workflow to the visual canvas.</p></Enter>
    <div className="making-layout">
      <div className="making-steps" aria-label="Explore the development process">{makingSteps.map(({title,label},i)=><button key={title} type="button"
        aria-pressed={active===i} onClick={()=>setActive(i)}>
        <span className="making-number">0{i+1}</span><span><small>{label}</small><strong>{title}</strong></span><ArrowUpRight size={18}/>
      </button>)}</div>
      <div className="making-panel"><AnimatePresence mode="wait"><motion.div key={active}
        initial={reduce?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} exit={reduce?{}:{opacity:0,y:-8}} transition={{duration:.25}}>
        <div className="making-figure" aria-hidden="true">
          <motion.div className="making-orbit orbit-one" initial={reduce?false:{rotate:-20}} animate={{rotate:0}} transition={{duration:.7}}/>
          <motion.div className="making-orbit orbit-two" initial={reduce?false:{rotate:20}} animate={{rotate:0}} transition={{duration:.7}}/>
          <motion.div className="making-core" initial={reduce?false:{scale:.85}} animate={{scale:1}} transition={{type:'spring',stiffness:240,damping:18}}><Icon size={35} strokeWidth={1.4}/></motion.div>
          <Boxes className="making-figure-detail" size={18}/>
        </div>
        <span className="editorial-index">0{active+1} / {current.label}</span><h3>{current.title}</h3><p>{current.text}</p>
      </motion.div></AnimatePresence></div>
    </div>
  </section>
}
