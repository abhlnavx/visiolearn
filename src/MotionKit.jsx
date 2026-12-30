import { useId, useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'

const spring={stiffness:260,damping:23,mass:.55}
export function MagneticAction({children,onClick,href,className=''}) {
  const ref=useRef(null)
  const reduce=useReducedMotion()
  const mx=useMotionValue(0),my=useMotionValue(0)
  const x=useSpring(mx,spring),y=useSpring(my,spring)
  const move=e=>{
    if(reduce||e.pointerType!=='mouse'||!ref.current)return
    const r=ref.current.getBoundingClientRect()
    mx.set((e.clientX-r.left-r.width/2)*.16)
    my.set((e.clientY-r.top-r.height/2)*.22)
  }
  const reset=()=>{mx.set(0);my.set(0)}
  const props={ref,className,onPointerMove:move,onPointerLeave:reset,onPointerCancel:reset,
    style:reduce?{}:{x,y},whileTap:reduce?{}:{scale:.96}}
  return href?<motion.a {...props} href={href}>{children}</motion.a>
    :<motion.button {...props} type="button" onClick={onClick}>{children}</motion.button>
}
export function TiltMark() {
  const ref=useRef(null)
  const reduce=useReducedMotion()
  const px=useMotionValue(0),py=useMotionValue(0)
  const rx=useSpring(useTransform(py,[-1,1],[17,-17]),spring)
  const ry=useSpring(useTransform(px,[-1,1],[-20,20]),spring)
  const glareX=useTransform(px,[-1,1],['0%','100%'])
  const move=e=>{
    if(reduce||e.pointerType!=='mouse'||!ref.current)return
    const r=ref.current.getBoundingClientRect()
    px.set((e.clientX-r.left-r.width/2)/(r.width/2))
    py.set((e.clientY-r.top-r.height/2)/(r.height/2))
  }
  return <span ref={ref} className="mark-tile" aria-hidden="true" onPointerMove={move}
    onPointerLeave={()=>{px.set(0);py.set(0)}}>
    <motion.span className="mark-tilt" style={reduce?{}:{rotateX:rx,rotateY:ry,transformPerspective:600}}>
      <span className="mark-tile-face"><img src="/visiolearn-mark.svg" alt=""/>
        <motion.i className="mark-sheen" style={{left:glareX}}/>
      </span>
    </motion.span>
  </span>
}
const draw={rest:{pathLength:1,opacity:1},hover:{pathLength:1,opacity:1,transition:{staggerChildren:.045}}}
const stroke={rest:{pathLength:1,opacity:.8},hover:{pathLength:[1,0,1],opacity:[.8,.45,1],transition:{duration:.8,times:[0,.3,1],ease:[.22,1,.36,1]}}}
export function PortalIllustration({type,index}) {
  const reduce=useReducedMotion()
  const lineVariant=reduce?undefined:stroke
  const path=(d,key)=> <motion.path key={key} d={d} variants={lineVariant} />
  return <svg className="portal-illustration" viewBox="0 0 240 130" aria-hidden="true">
    <motion.g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" variants={draw}>
      {type===0&&<>
        {path('M49 79L120 35 191 79 120 112 49 79M120 35v77M49 79l71 12 71-12','net')}
        {[ [49,79],[120,35],[191,79],[120,112],[120,91] ].map(([cx,cy],i)=><motion.circle key={i} cx={cx} cy={cy} r={i===1?9:6} fill="#d5d2ff" variants={lineVariant}/>)}
      </>}
      {type===1&&<>
        {Array.from({length:15},(_,i)=>{const x=36+i*9,h=8+Math.abs(Math.sin(i*.72))*42;return path('M'+x+' '+(65-h/2)+'v'+h,i)})}
        {path('M177 43h28v44h-28zM184 54h14M184 62h14M184 70h9','doc')}
      </>}
      {type===2&&<>
        {[15,29,43].map((r,i)=><motion.circle key={r} cx="120" cy="65" r={r} variants={lineVariant} strokeDasharray={i===2?'3 5':undefined}/>)}
        {path('M120 22v-7M120 108v7M77 65h-7M163 65h7','rays')}
        <motion.circle cx="120" cy="65" r="5" fill="#9a8aff" animate={reduce?{}:{scale:[1,1.5,1]}} transition={{duration:1.8,repeat:Infinity}}/>
      </>}
      {type===3&&<>
        {path('M54 43l53-13 68 22-53 14zM54 43v39l68 24 53-15V52M122 66v40M63 72l59 22 45-14','book')}
        {path('M73 45l47 16M86 41l47 16M99 37l47 16','pages')}
      </>}
    </motion.g>
    <text x="224" y="117" textAnchor="end" fill="currentColor" fontSize="9" letterSpacing="1">0{index+1}</text>
  </svg>
}
function wavePath(phase) {
  return Array.from({length:151},(_,i)=>{
    const x=10+i/150*540
    const envelope=Math.sin(i/150*Math.PI)**1.4
    const y=90+envelope*(Math.sin(i*.23+phase)*35+Math.sin(i*.11-phase)*16)
    return (i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)
  }).join(' ')
}
export function SignalWave() {
  const id=useId().replace(/:/g,'')
  const reduce=useReducedMotion()
  const frames=[0,Math.PI/2,Math.PI,Math.PI*1.5,Math.PI*2].map(wavePath)
  return <svg className="signal-wave" viewBox="0 0 560 180" aria-hidden="true">
    <defs><linearGradient id={id+'wave'}><stop stopColor="#00b9e9"/><stop offset=".5" stopColor="#497cf2"/><stop offset="1" stopColor="#7737ff"/></linearGradient></defs>
    <path d="M10 90h540" stroke="#a6a0d8" strokeDasharray="3 6" fill="none"/>
    {[0,1,2].map((n)=><motion.path key={n} d={frames[0]} fill="none" stroke={'url(#'+id+'wave)'} strokeWidth={n===1?2.5:1.2}
      opacity={n===1?1:.3} transform={'translate(0 '+(n-1)*10+')'}
      animate={reduce?{}:{d:frames}} transition={{duration:3.6,repeat:Infinity,ease:'linear'}}/>)}
  </svg>
}
