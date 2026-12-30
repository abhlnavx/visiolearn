import pg from 'pg'

let pool
function database() {
  if (!process.env.DATABASE_URL) return null
  if (!pool) pool = new pg.Pool({connectionString:process.env.DATABASE_URL, max:3})
  return pool
}

export function configuration(env=process.env) {
  return {configured:Boolean(env.LESSON_API_KEY), shared:Boolean(env.DATABASE_URL),
    realtimeUrl:env.SUPABASE_URL || '', realtimeKey:env.SUPABASE_ANON_KEY || ''}
}

const instruction = `Create an accurate educational visual lesson from the user's explanation, including unfamiliar topics.
Choose the representation that best fits the concept. Return a JSON object with title, subject,
kind (process, concept, timeline, comparison, graph, diagram, molecule, circuit, map),
summary, steps (3-5 short strings), notes (3 strings), cards (array of {front,back}),
quiz (array of {question,choices,answer,explanation}, zero-based answer).
For graphs include numeric points [{x,y}], xLabel and yLabel when justified.
For diagrams include nodes [{id,label,x,y}] and edges [{from,to}], with coordinates 0-100.
For maps optionally include regions [{points:[{x,y}]}]. Use meaningful labels and relationships.
Include uncertainty as a short uncertainty string when appropriate. Avoid invented facts or measurements.`

function normalize(data) {
  if (!data || typeof data.title!=='string' || typeof data.summary!=='string' ||
      !Array.isArray(data.steps) || !Array.isArray(data.notes) ||
      !Array.isArray(data.cards) || !Array.isArray(data.quiz)) throw new Error('Invalid lesson response')
  return {...data, title:data.title.slice(0,160), summary:data.summary.slice(0,4000),
    uncertainty:typeof data.uncertainty==='string'?data.uncertainty.slice(0,1000):undefined,
    nodes:Array.isArray(data.nodes)?data.nodes.filter(n=>n && typeof n.label==='string' && Number.isFinite(n.x) && Number.isFinite(n.y)).slice(0,30):undefined,
    edges:Array.isArray(data.edges)?data.edges.filter(e=>e && typeof e==='object').slice(0,60):undefined,
    regions:Array.isArray(data.regions)?data.regions.filter(r=>Array.isArray(r?.points)).slice(0,20):undefined,
    points:Array.isArray(data.points)?data.points.filter(p=>Number.isFinite(p?.x) && Number.isFinite(p?.y)).slice(0,200):undefined,
    steps:data.steps.filter(s=>typeof s==='string').slice(0,8),
    notes:data.notes.filter(s=>typeof s==='string').slice(0,12),
    cards:data.cards.filter(c=>typeof c?.front==='string' && typeof c?.back==='string').slice(0,12),
    quiz:data.quiz.filter(q=>typeof q?.question==='string' && Array.isArray(q.choices) && Number.isInteger(q.answer)
      && q.answer>=0 && q.answer<q.choices.length).slice(0,12)}
}

async function bodyOf(req) {
  if (req.body && typeof req.body==='object') return req.body
  let body=''
  for await (const chunk of req) {
    body+=chunk
    if (body.length>1000000) throw new Error('Request too large')
  }
  return JSON.parse(body || '{}')
}

async function lessonEmbedding(input) {
  if (!process.env.LESSON_EMBEDDING_MODEL || !database()) return null
  try {
    const response=await fetch(process.env.LESSON_EMBEDDING_URL || 'https://api.openai.com/v1/embeddings',{
      method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.LESSON_API_KEY},
      body:JSON.stringify({model:process.env.LESSON_EMBEDDING_MODEL,input})
    })
    if (!response.ok) return null
    const vector=(await response.json()).data?.[0]?.embedding
    return Array.isArray(vector) && vector.length===1536 ? '['+vector.join(',')+']' : null
  } catch {return null}
}

async function generateWithCache(input,level,onProgress) {
  const db=database()
  if (db) {
    try {
      const exact=await db.query(`select spec from visiolearn.lesson_knowledge where input=$1 and level=$2
        order by created_at desc limit 1`,[input.trim(),level])
      if (exact.rows[0]) return exact.rows[0].spec
    } catch { /* The database migration may not be installed yet. */ }
  }
  const vector=await lessonEmbedding(input)
  if (db && vector) {
    try {
      const found=await db.query(`select spec from visiolearn.lesson_embeddings where level=$2
        and embedding operator(extensions.<=>) $1::extensions.vector < 0.08
        order by embedding operator(extensions.<=>) $1::extensions.vector limit 1`,[vector,level])
      if (found.rows[0]) return found.rows[0].spec
    } catch { /* The optional vector migration may not be installed. */ }
  }
  const spec=await generate(input,level,onProgress)
  if (db) {
    try {
      const topic=await db.query('insert into visiolearn.topics(title,subject) values($1,$2) returning id',[spec.title,spec.subject || null])
      for (const step of spec.steps) {
        await db.query('insert into visiolearn.concepts(topic_id,description) values($1,$2)',[topic.rows[0].id,step])
      }
      await db.query('insert into visiolearn.lesson_knowledge(topic_id,input,level,spec) values($1,$2,$3,$4)',
        [topic.rows[0].id,input.trim(),level,spec])
    } catch { /* Lesson generation remains available if storage is unavailable. */ }
  }
  if (db && vector) {
    try {await db.query(`insert into visiolearn.lesson_embeddings(level,embedding,spec)
      values($1,$2::extensions.vector,$3)`,[level,vector,spec])} catch { /* Optional cache. */ }
  }
  return spec
}

async function generate(input,level,onProgress) {
  const response=await fetch(process.env.LESSON_API_URL || 'https://api.openai.com/v1/chat/completions',{
    method:'POST', headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.LESSON_API_KEY},
    body:JSON.stringify({model:process.env.LESSON_MODEL || 'gpt-4o-mini',stream:Boolean(onProgress),
      response_format:{type:'json_object'},messages:[{role:'system',content:instruction},
        {role:'user',content:JSON.stringify({input,level})}]})
  })
  if (!response.ok) throw new Error('Lesson provider unavailable')
  if (!onProgress) return normalize(JSON.parse((await response.json()).choices[0].message.content))
  let buffer='', content=''
  const decoder=new TextDecoder()
  for await (const chunk of response.body) {
    buffer+=decoder.decode(chunk,{stream:true})
    const lines=buffer.split('\n'); buffer=lines.pop()
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      const value=line.slice(6).trim()
      if (value==='[DONE]') continue
      const part=JSON.parse(value).choices?.[0]?.delta?.content || ''
      if (part) {content+=part; onProgress(content.length)}
    }
  }
  return normalize(JSON.parse(content))
}

async function notify(code,revision) {
  const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return
  try {
    await fetch(url.replace(/\/$/,'')+'/realtime/v1/api/broadcast',{
      method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({messages:[{topic:'visiolearn-room-'+code,event:'updated',payload:{revision}}]})
    })
  } catch { /* Clients also refresh periodically. */ }
}

export async function apiHandler(req,res) {
  const url=new URL(req.url,'http://localhost')
  const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  try {
    if (url.pathname==='/api/status') return reply(200,configuration())
    if (url.pathname==='/api/explain' || url.pathname==='/api/explain-stream') {
      if (req.method!=='POST') return reply(405,{error:'Use POST.'})
      const {input,level='Intermediate'}=await bodyOf(req)
      if (typeof input!=='string' || !input.trim() || input.length>8000) return reply(400,{error:'Enter up to 8,000 characters.'})
      if (!process.env.LESSON_API_KEY) return reply(503,{error:'No lesson provider configured.'})
      if (url.pathname.endsWith('-stream')) {
        res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'})
        const event=(type,data)=>res.write('event: '+type+'\ndata: '+JSON.stringify(data)+'\n\n')
        try {const spec=await generateWithCache(input,level,n=>event('progress',{characters:n}));event('result',spec)}
        catch {event('error',{error:'Lesson generation failed. Try again or use offline mode.'})}
        return res.end()
      }
      return reply(200,await generateWithCache(input,level))
    }
    const roomMatch=url.pathname.match(/^\/api\/rooms\/([A-Z0-9]{12})$/)
    if (roomMatch) {
      const db=database(), code=roomMatch[1]
      if (!db) return reply(503,{error:'Shared storage is not configured.'})
      if (req.method==='GET') {
        const result=await db.query('select state from visiolearn.live_sessions where code=$1',[code])
        return result.rows[0]?reply(200,result.rows[0].state):reply(404,{error:'Classroom not found.'})
      }
      if (req.method==='PUT') {
        const room=await bodyOf(req)
        if (room.code!==code || !['ready','live','ended'].includes(room.status)) return reply(400,{error:'Invalid session.'})
        const previous=(await db.query('select state from visiolearn.live_sessions where code=$1',[code])).rows[0]?.state
        const result=await db.query(`insert into visiolearn.live_sessions(code,title,state,status)
          values($1,$2,$3,$4) on conflict(code) do update set title=excluded.title,state=excluded.state,
          status=excluded.status,revision=live_sessions.revision+1,updated_at=now() returning revision`,[code,String(room.title).slice(0,80),room,room.status])
        const oldSpecs=new Map([...(previous?.resources || []),...(previous?.shared?[previous.shared]:[])].map(s=>[s.title,JSON.stringify(s)]))
        const newSpecs=new Map([...(room.resources || []),...(room.shared?[room.shared]:[])].map(s=>[s.title,s]))
        for (const spec of [...newSpecs.values()].slice(0,31)) {
          if (!spec?.title) continue
          if (oldSpecs.get(spec.title)===JSON.stringify(spec)) continue
          const visual=await db.query(`insert into visiolearn.visual_specifications(session_code,title,spec)
            values($1,$2,$3) on conflict(session_code,title) do update set spec=excluded.spec returning id`,[code,spec.title,spec])
          await db.query(`insert into visiolearn.learning_resources(visual_id,summary,notes,flashcards,quizzes)
            values($1,$2,$3,$4,$5) on conflict(visual_id) do update set summary=excluded.summary,
            notes=excluded.notes,flashcards=excluded.flashcards,quizzes=excluded.quizzes`,
          [visual.rows[0].id,spec.summary,JSON.stringify(spec.notes || []),JSON.stringify(spec.cards || []),JSON.stringify(spec.quiz || [])])
        }
        const transcript=(room.transcript || []).filter(t=>typeof t==='string')
        if (JSON.stringify(previous?.transcript)!==JSON.stringify(transcript)) {
          await db.query(`insert into visiolearn.lesson_transcripts(session_code,content)
            values($1,$2) on conflict(session_code) do update set content=excluded.content,updated_at=now()`,[code,JSON.stringify(transcript)])
        }
        await notify(code,result.rows[0].revision)
        return reply(200,{revision:result.rows[0].revision})
      }
      return reply(405,{error:'Method not supported.'})
    }
    return reply(404,{error:'Not found.'})
  } catch {return reply(500,{error:'The requested service could not complete the operation.'})}
}
