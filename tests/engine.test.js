import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

test('unlisted topics produce an explicitly offline scaffold',async()=>{
  const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},appType:'custom'})
  try {
    const {offlineSpec,generateSpec}=await vite.ssrLoadModule('/src/engine.js')
    const spec=offlineSpec('Explain the Coandă effect','Beginner')
    assert.equal(spec.source,'offline')
    assert.match(spec.title,/Coandă/)
    assert.match(spec.summary,/Offline study scaffold/)
    const generated=await generateSpec('Heat converts water into steam','Intermediate',false)
    assert.equal(generated.kind,'process')
    assert.deepEqual(generated.steps,['water','Heat','steam'])
  } finally {await vite.close()}
})
