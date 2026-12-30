import { useState } from 'react'
import { ArrowRight, BookOpen, RotateCcw } from 'lucide-react'

function ScienceDiagram({ type }) {
  if (type === 'leaf') return <div className="science-figure"><svg viewBox="0 0 640 300" role="img" aria-label="Photosynthesis diagram showing sunlight, water and carbon dioxide entering a leaf, with glucose and oxygen produced">
    <defs><marker id="leaf-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0l6 3-6 3" fill="#ad4927"/></marker></defs>
    <g stroke="#b95c27" fill="none" strokeWidth="2"><circle cx="100" cy="61" r="22" fill="#e9a154"/>{Array.from({length:8},(_,i)=><path key={i} d="M100 29v-9" transform={'rotate('+i*45+' 100 61)'}/>)}</g>
    <path d="M212 215C227 106 343 65 435 90c-7 86-74 146-182 140Z" fill="#a5ae80" stroke="#586647" strokeWidth="2"/>
    <g fill="none" stroke="#586647" strokeWidth="2"><path d="M189 254Q273 174 420 100"/><path d="M251 207l-6-42m32 25l-1-55m30 37l13-58m20 36l26-48m-100 94l46 20m-15-39l57 20m-17-43l53 15"/></g>
    <g stroke="#ad4927" strokeWidth="1.6" fill="none" markerEnd="url(#leaf-arrow)"><path d="M132 68l91 42"/><path d="M121 167l91 17"/><path d="M143 236l62-17"/><path d="M427 111l79-22"/><path d="M419 162l87 25"/></g>
    <g fill="#37372d" fontSize="15" fontFamily="Segoe UI, Arial, sans-serif"><text x="44" y="106">Sunlight</text><text x="39" y="169">CO₂</text><text x="60" y="240">Water</text><text x="514" y="92">Oxygen</text><text x="514" y="192">Glucose</text></g>
    <text x="306" y="272" textAnchor="middle" fontSize="11" letterSpacing="2" fill="#686657">LEAF / ENERGY CONVERSION</text>
  </svg></div>
  if (type === 'cpu') return <div className="science-figure"><svg viewBox="0 0 640 250" role="img" aria-label="CPU instruction cycle: fetch, decode, execute">
    <g stroke="#ab9d85" strokeWidth="2" fill="none">{Array.from({length:13},(_,i)=><g key={i}><path d={'M'+(176+i*24)+' 37v-14M'+(176+i*24)+' 213v14'}/></g>)}</g>
    <rect x="150" y="37" width="340" height="176" rx="8" fill="#292a23" stroke="#8b785e" strokeWidth="2"/>
    <rect x="161" y="48" width="318" height="154" rx="4" fill="none" stroke="#6b624f"/>
    <g fill="#e89359" fontSize="12" letterSpacing="1.5"><text x="180" y="72">PROCESSOR</text></g>
    {['Fetch','Decode','Execute'].map((s,i)=><g key={s}><rect x={177+i*101} y="93" width="84" height="72" rx="4" fill="#454235" stroke="#d67b42"/><text x={219+i*101} y="134" textAnchor="middle" fill="#fff0da" fontSize="15">{s}</text>{i<2 && <path d={'M'+(262+i*101)+' 129h14l-4-4m4 4l-4 4'} fill="none" stroke="#f09256" strokeWidth="1.5"/>}</g>)}
    <g fill="#696456" fontSize="12"><text x="30" y="119">Memory</text><text x="508" y="119">Result</text></g>
    <g fill="none" stroke="#ad4927" strokeWidth="1.6"><path d="M87 125h60l-6-4m6 4l-6 4M492 125h60l-6-4m6 4l-6 4"/></g>
  </svg></div>
  return null
}
function CircuitModel() {
  const [closed,setClosed]=useState(false)
  return <div className="science-figure circuit-model"><svg viewBox="0 0 640 265" role="img" aria-label={closed?'Closed circuit with a lit bulb':'Open circuit with an unlit bulb'}>
    <g stroke="#46473c" strokeWidth="3" fill="none"><path d="M150 85h105m50 0h185v120H380m-50 0H150V85"/>
      <path d={closed?'M255 85h50':'M255 85l43-32'}/><path d="M330 205h20m15 0h15"/>
      <path d="M350 184v42m15-34v26" stroke="#a74b27" strokeWidth="4"/>
    </g>
    <circle cx="410" cy="85" r="24" fill={closed?'#e7a254':'#e1d9c9'} stroke="#46473c" strokeWidth="3"/>
    <path d="M395 70l30 30m0-30l-30 30" stroke="#46473c" strokeWidth="2"/>
    <g fill="#46473c"><circle cx="255" cy="85" r="4"/><circle cx="305" cy="85" r="4"/></g>
    <g fontSize="15" fill="#5f5d50"><text x="240" y="35">Switch</text><text x="390" y="45">Bulb</text><text x="325" y="250">Battery</text></g>
  </svg><button className="button outline" onClick={() => setClosed(!closed)}>{closed?'Open switch':'Close switch'}</button></div>
}
function StructuredDiagram({ spec }) {
  const clamp=n=>Math.max(0,Math.min(100,Number(n)||0))
  const nodes=spec.nodes.slice(0,30).map(n=>({...n,px:45+clamp(n.x)*5.5,py:30+clamp(n.y)*2.3}))
  const byId=new Map(nodes.map(n=>[n.id,n]))
  return <div className="science-figure structured-model"><svg viewBox="0 0 640 300" role="img" aria-label={spec.title+' schematic'}>
    {(spec.regions || []).slice(0,20).map((r,i) => <g key={i}>
      <polygon points={(r.points || []).map(p=>(35+clamp(p.x)*5.7)+','+(15+clamp(p.y)*2.65)).join(' ')} fill={['#b4bd92','#dca477','#c7bda5','#d5c887'][i%4]} stroke="#746b56"/>
    </g>)}
    {(spec.edges || []).slice(0,60).map((e,i) => {const a=byId.get(e.from),b=byId.get(e.to);return a && b ? <path key={i} d={'M'+a.px+' '+a.py+'L'+b.px+' '+b.py} stroke="#a24d2a" strokeWidth="2.5"/> : null})}
    {nodes.map((n,i)=><g key={i}><circle cx={n.px} cy={n.py} r={spec.kind==='molecule'?15:7} fill="#b94b25" stroke="#fff5df" strokeWidth="2"/>
      <text x={n.px} y={n.py+(spec.kind==='molecule'?30:23)} textAnchor="middle" fontSize="13" fill="#33352c" paintOrder="stroke" stroke="#f3efe4" strokeWidth="3">{String(n.label || '').slice(0,28)}</text></g>)}
  </svg><div className="diagram-kicker">Schematic / not to scale</div></div>
}
function Plot({ points, xLabel, yLabel }) {
  const valid=points.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y)).slice(0,200)
  if (valid.length<2) return null
  const xs=valid.map(p=>p.x), ys=valid.map(p=>p.y)
  const xmin=Math.min(...xs), xmax=Math.max(...xs), ymin=Math.min(...ys), ymax=Math.max(...ys)
  const px=x=>45+(x-xmin)/(xmax-xmin || 1)*560
  const py=y=>285-(y-ymin)/(ymax-ymin || 1)*250
  const path=valid.map((p,i)=>(i?'L':'M')+px(p.x).toFixed(1)+' '+py(p.y).toFixed(1)).join(' ')
  return <div className="graph-wrap"><div className="graph-title">Data plot <span>{yLabel || 'Y'} / {xLabel || 'X'}</span></div>
    <svg viewBox="0 0 640 330" role="img" aria-label="Lesson data plot">
      {Array.from({length:6},(_,i)=><g key={i}><path d={'M45 '+(35+i*50)+'h560M'+(45+i*112)+' 35v250'} stroke="#d8d3c8" fill="none"/>
        <text x={45+i*112} y="302" fontSize="11" textAnchor="middle" fill="#69675e">{(xmin+(xmax-xmin)*i/5).toFixed(1)}</text></g>)}
      <path d="M45 35v250h560" fill="none" stroke="#44453b"/>
      <path d={path} fill="none" stroke="#b94b25" strokeWidth="3"/>
      <text x="325" y="324" textAnchor="middle" fontSize="12" fill="#69675e">{xLabel || 'X'}</text>
    </svg></div>
}
export function Visual({ spec }) {
  const [a, setA] = useState(1)
  const [b, setB] = useState(0)
  const [c, setC] = useState(0)
  if (!spec) return <div className="visual-empty"><BookOpen size={34}/><h3>Your visual goes here</h3><p>Generate an explanation to open the visual canvas.</p></div>
  if (/simple circuit|electric circuit/i.test(spec.title)) return <div className="diagram"><div className="diagram-kicker">Physics / interactive circuit</div><CircuitModel/></div>
  if (Array.isArray(spec.nodes) && spec.nodes.length) return <div className="diagram"><div className="diagram-kicker">{spec.subject} / {spec.kind}</div><StructuredDiagram spec={spec}/></div>
  if (spec.kind==='graph' && !/quadratic|parabola/i.test(spec.title) && Array.isArray(spec.points)) {
    return <Plot points={spec.points} xLabel={spec.xLabel} yLabel={spec.yLabel}/>
  }
  if (spec.kind === 'graph' && /quadratic|parabola/i.test(spec.title)) {
    const points = Array.from({length: 161}, (_,i) => {
      const x = -5 + i / 16
      return (i ? 'L' : 'M') + (320 + x * 48).toFixed(1) + ' ' + (175 - (a*x*x+b*x+c)*12).toFixed(1)
    }).join(' ')
    return <div className="graph-wrap"><div className="graph-title">Quadratic explorer <span>y = {a}x² {b < 0 ? '−' : '+'} {Math.abs(b)}x {c < 0 ? '−' : '+'} {Math.abs(c)}</span></div>
      <svg viewBox="0 0 640 350" role="img" aria-label="Interactive quadratic graph">
        <defs><clipPath id="plot-clip"><rect x="30" y="15" width="580" height="320"/></clipPath></defs>
        {Array.from({length: 11}, (_,i) => <g key={i}><path d={'M'+(80+i*48)+' 15v320'} stroke="#d8d3c8"/><text x={80+i*48} y="348" textAnchor="middle" fontSize="11" fill="#69675e">{i-5}</text></g>)}
        {Array.from({length: 13}, (_,i) => <path key={i} d={'M30 '+(31+i*24)+'h580'} stroke="#d8d3c8"/>)}
        <path d="M30 175h580M320 15v320" stroke="#34352e" strokeWidth="1.5"/>
        <path d={points} fill="none" stroke="#c64c21" strokeWidth="3" clipPath="url(#plot-clip)"/>
      </svg>
      <div className="sliders">{[['a',a,setA,-3,3],['b',b,setB,-5,5],['c',c,setC,-5,5]].map(([label,value,set,min,max]) => <label key={label}>{label} <b>{value}</b><input type="range" min={min} max={max} value={value} onChange={e => { const n=Number(e.target.value); if(label !== 'a' || n !== 0) set(n) }}/></label>)}
      <button className="icon-button" onClick={() => {setA(1);setB(0);setC(0)}} aria-label="Reset graph"><RotateCcw size={16}/></button></div>
    </div>
  }
  const steps = (spec.steps || []).slice(0, 5)
  const illustration = /photosynthesis/i.test(spec.title) ? 'leaf' : /cpu instruction cycle/i.test(spec.title) ? 'cpu' : null
  return <div className={'diagram diagram-' + (spec.kind || 'concept')}>
    <div className="diagram-kicker">{spec.subject || 'Study model'} / {spec.kind || 'concept'}</div>
    {illustration ? <ScienceDiagram type={illustration}/> : spec.kind === 'concept' ? <div className="concept-map"><div className="concept-center">{spec.title}</div><div className="concept-branches">{steps.map((s,i) => <div key={i}><span>0{i+1}</span>{s}</div>)}</div></div>
      : <div className="diagram-steps">{steps.map((s,i) => <div className="step-wrap" key={i}><div className="step-node"><span>0{i+1}</span><strong>{s}</strong></div>{spec.kind!=='comparison' && spec.kind!=='timeline' && i < steps.length-1 && <ArrowRight className="step-arrow" size={20}/>}</div>)}</div>}
    {spec.formula && <div className="formula">{spec.formula}</div>}
  </div>
}
export function Revision({ spec }) {
  const [tab, setTab] = useState('Notes')
  const [flipped, setFlipped] = useState({})
  const [answers, setAnswers] = useState({})
  if (!spec) return <p className="muted">Generate or receive a lesson to access revision material.</p>
  return <div className="revision">
    <div className="tabs">{['Notes','Flashcards','Quiz'].map(t => <button key={t} className={tab===t?'selected':''} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === 'Notes' && <div className="notes"><h3>{spec.title}</h3><p>{spec.summary}</p><ol>{(spec.notes || []).map((n,i) => <li key={i}>{n}</li>)}</ol></div>}
    {tab === 'Flashcards' && <div className="flash-grid">{(spec.cards || []).map((card,i) => <button className="flashcard" key={i} onClick={() => setFlipped(f => ({...f,[i]:!f[i]}))}><small>{flipped[i]?'ANSWER':'QUESTION'} · {i+1}</small><strong>{flipped[i]?card.back:card.front}</strong><span>Click to flip</span></button>)}</div>}
    {tab === 'Quiz' && <div className="quiz">{(spec.quiz || []).map((q,i) => <div className="quiz-item" key={i}><h3>{i+1}. {q.question}</h3><div className="choices">{q.choices.map((choice,j) => <button key={j} className={answers[i]===j?'chosen':''} onClick={() => setAnswers(v => ({...v,[i]:j}))}>{choice}</button>)}</div>{answers[i] != null && <p>{answers[i]===q.answer?'Correct. ':'Try again. '}{answers[i]===q.answer && q.explanation}</p>}</div>)}<button className="text-button" onClick={() => setAnswers({})}>Reset quiz</button></div>}
  </div>
}
