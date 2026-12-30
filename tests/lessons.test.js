import test from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { apiHandler, configuration } from '../server/lessons.js'

async function call(path,method='GET',body) {
  const req=Readable.from(body?[JSON.stringify(body)]:[])
  req.url=path;req.method=method
  let status,headers,content=''
  const res={
    writeHead(s,h){status=s;headers=h},
    write(s){content+=s},
    end(s=''){content+=s},
  }
  await apiHandler(req,res)
  return {status,headers,content}
}

test('configuration reports the unconfigured fallback',async()=>{
  assert.equal(configuration({}).configured,false)
  assert.equal(configuration({}).shared,false)
  const result=await call('/api/status')
  assert.equal(result.status,200)
  assert.equal(JSON.parse(result.content).configured,Boolean(process.env.LESSON_API_KEY))
})

test('a lesson requires a nonempty explanation',async()=>{
  const result=await call('/api/explain','POST',{input:'  '})
  assert.equal(result.status,400)
})

test('streamed provider output becomes a structured lesson',async()=>{
  const previous=process.env.LESSON_API_KEY, previousDatabase=process.env.DATABASE_URL, originalFetch=globalThis.fetch
  process.env.LESSON_API_KEY='test-provider'
  delete process.env.DATABASE_URL
  const lesson={title:'Osmosis',subject:'Biology',kind:'process',summary:'Water moves across a selective membrane.',
    steps:['Water','Membrane','Movement'],notes:['Water movement'],cards:[{front:'What moves?',back:'Water'}],
    quiz:[{question:'What moves?',choices:['Water','Light'],answer:0,explanation:'Water crosses the membrane.'}]}
  globalThis.fetch=async()=>new Response([
    'data: '+JSON.stringify({choices:[{delta:{content:JSON.stringify(lesson)}}]})+'\n\n',
    'data: [DONE]\n\n',
  ].join(''),{status:200})
  try {
    const result=await call('/api/explain-stream','POST',{input:'Explain osmosis',level:'Beginner'})
    assert.equal(result.status,200)
    assert.match(result.headers['Content-Type'],/event-stream/)
    assert.match(result.content,/event: progress/)
    const data=result.content.match(/event: result\ndata: (.+)/)
    assert.equal(JSON.parse(data[1]).title,'Osmosis')
  } finally {
    globalThis.fetch=originalFetch
    if (previous===undefined) delete process.env.LESSON_API_KEY
    else process.env.LESSON_API_KEY=previous
    if (previousDatabase===undefined) delete process.env.DATABASE_URL
    else process.env.DATABASE_URL=previousDatabase
  }
})
