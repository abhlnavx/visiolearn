import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

function lessonProvider(env) {
  const key = env.LESSON_API_KEY
  const endpoint = env.LESSON_API_URL || 'https://api.openai.com/v1/chat/completions'
  const model = env.LESSON_MODEL || 'gpt-4o-mini'
  function attach(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url?.startsWith('/api/')) return next()
      const reply = (status, data) => {
        res.writeHead(status, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify(data))
      }
      if (req.url === '/api/status') return reply(200, { configured: Boolean(key) })
      if (req.url !== '/api/explain' || req.method !== 'POST') return reply(404, { error: 'Not found' })
      if (!key) return reply(503, { error: 'No AI provider configured.' })
      try {
        let body = ''
        for await (const chunk of req) body += chunk
        const { input, level } = JSON.parse(body)
        if (typeof input !== 'string' || !input.trim() || input.length > 8000) return reply(400, { error: 'Enter a lesson of up to 8,000 characters.' })
        const result = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
          body: JSON.stringify({ model, response_format: { type: 'json_object' }, messages: [
            { role: 'system', content: 'Create an accurate educational visual lesson at the requested level. Return JSON with title, subject, kind (process, concept, timeline, comparison, graph, diagram, molecule, circuit, or map), summary, steps (3 to 5 short strings), notes (3 strings), cards (array of {front,back}), quiz (array of {question,choices,answer,explanation}, answer is zero-based). For a graph optionally include points (array of numeric {x,y}), xLabel and yLabel. For diagram, molecule, circuit or schematic map optionally include nodes (array of {id,label,x,y} with x and y from 0 to 100) and edges (array of {from,to} referencing node IDs). Maps may include regions (array of {points:[{x,y}]} in the same coordinates). Use schematic diagrams where suitable. Do not invent facts or data.' },
            { role: 'user', content: JSON.stringify({ input, level }) },
          ] }),
        })
        if (!result.ok) throw new Error('Provider unavailable')
        const response = await result.json()
        const data = JSON.parse(response.choices[0].message.content)
        if (!data.title || !data.summary || !Array.isArray(data.steps) || !Array.isArray(data.notes) || !Array.isArray(data.cards) || !Array.isArray(data.quiz)) throw new Error('Invalid response')
        return reply(200, data)
      } catch {
        return reply(502, { error: 'The AI provider could not generate a lesson. Try again or choose offline mode.' })
      }
    })
  }
  return { name: 'lesson-provider', configureServer: attach, configurePreviewServer: attach }
}
export default defineConfig(({ mode }) => ({
  plugins: [react(), lessonProvider(loadEnv(mode, process.cwd(), ''))],
}))
