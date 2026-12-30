import { topics } from './data/topics'

// The provider and the offline scaffold return the same visual specification.
export const visualKinds = ['process', 'concept', 'timeline', 'comparison', 'graph']
const rules = [
  ['Mathematics', 'graph', /quadratic|equation|function|parabola|algebra|calculus|graph/i],
  ['History', 'timeline', /revolution|historical|history|war|empire|century/i],
  ['Computer science', 'process', /cpu|algorithm|computer|program|instruction|recursion|software/i],
  ['Biology', 'process', /photosynthesis|cell|biology|organism|respiration|genetic/i],
  ['Physics', 'process', /physics|induction|force|energy|motion|magnet|electric|circuit/i],
  ['Chemistry', 'process', /chemistry|molecule|atom|reaction|chemical/i],
  ['Economics', 'comparison', /economics|supply|demand|market|inflation/i],
  ['Geography', 'process', /geography|climate|water cycle|erosion|river/i],
  ['Literature', 'concept', /literature|poem|novel|metaphor|character|story/i],
]
export function offlineSpec(input, level = 'Intermediate') {
  const clean = input.trim().replace(/^(please\s+)?(explain|describe|teach me about|what is|what are|let.s understand)\s+/i, '').replace(/[?.!]+$/, '')
  const match = rules.find(([, , pattern]) => pattern.test(input))
  const topic = (clean || input).slice(0, 90)
  // These are study prompts, deliberately not invented subject facts.
  const steps = match?.[1] === 'timeline'
    ? ['Background', 'Turning point', 'Consequences']
    : match?.[1] === 'comparison' ? ['First perspective', 'Shared factors', 'Second perspective']
    : ['Starting conditions', 'Key mechanism', 'Result']
  const source = input.trim()
  const examples = [
    [/\bcpu\b|instruction cycle/i, 'CPU instruction cycle', 'Computer science', 'process',
      'A CPU repeatedly fetches an instruction from memory, decodes it, then executes the operation.',
      ['Fetch', 'Decode', 'Execute'], ['What does the CPU do after fetching?', 'Decode the instruction']],
    [/french revolution/i, 'French Revolution', 'History', 'timeline',
      'The French Revolution began in 1789 amid financial crisis and conflict over political representation. It transformed France’s political institutions.',
      ['1789 · Estates-General', '1789 · Bastille', '1793 · Republic'], ['When did the Bastille fall?', '1789']],
    [/electromagnetic induction/i, 'Electromagnetic induction', 'Physics', 'process',
      'A changing magnetic flux through a circuit induces an electromotive force. A closed circuit can then carry current.',
      ['Changing flux', 'Induced voltage', 'Current in a closed loop'], ['What induces voltage?', 'A change in magnetic flux']],
    [/quadratic|parabola/i, 'Quadratic equations', 'Mathematics', 'graph',
      'A quadratic function has the form y = ax² + bx + c, where a is nonzero. Its graph is a parabola.',
      ['Coefficient a', 'Parabola', 'Vertex'], ['What must a be?', 'Nonzero']],
  ]
  const example = examples.find(([pattern]) => pattern.test(source))
  if (example) {
    const [, title, subject, kind, summary, parts, qa] = example
    const distractors={
      'CPU instruction cycle':['Store the result','Restart the operating system','Read a keyboard event'],
      'French Revolution':['1776','1804','1815'],
      'Electromagnetic induction':['A constant temperature','A fixed electric charge','A steady magnetic flux'],
      'Quadratic equations':['Zero','Negative only','Equal to c'],
    }[title]
    const choices=[distractors[0],qa[1],...distractors.slice(1)]
    return { title, subject, kind, summary, steps: parts, notes: [summary, 'Key sequence: ' + parts.join(' → '), 'Revisit the source: ' + source],
      cards: [{ front: qa[0], back: qa[1] }, { front: 'What are the key elements?', back: parts.join(' · ') }],
      quiz: [{ question: qa[0], choices, answer: 1, explanation: summary }], level, source: 'offline' }
  }
  const known = topics.find(t => source.toLowerCase().includes(t.title.toLowerCase()) || t.keywords.some(k => k.length > 6 && source.toLowerCase().includes(k)))
  if (known) return { title: known.title, subject: known.subject, kind: known.kind === 'Formula' ? 'concept' : 'process',
    summary: known.summary, steps: known.notes.map(n => n.split('.')[0]).slice(0, 3), notes: known.notes,
    cards: known.quiz.slice(0, 3).map(q => ({ front: q.question, back: q.choices[q.answer] })),
    quiz: known.quiz, level, source: 'offline', formula: known.formula }
  const conversion = source.match(/(.{2,65}?)\s+(?:converts?|transforms?|turns?)\s+(.{2,65}?)\s+into\s+(.{2,65}?)(?:[.!?]|$)/i)
  const sequence = source.split(/\s*(?:→|\bthen\b|\bnext\b)\s*/i).map(s => s.trim()).filter(Boolean)
  const comparison = topic.split(/\s+(?:vs\.?|versus|compared with)\s+/i)
  const dynamicSteps = conversion ? [conversion[2], conversion[1], conversion[3]]
    : sequence.length > 1 ? sequence.slice(0,5)
    : comparison.length > 1 ? comparison
    : ['Define ' + topic, 'Identify its key relationships', 'Apply it to an example']
  const kind = conversion || sequence.length > 1 ? 'process' : comparison.length > 1 ? 'comparison' : 'concept'
  const notes = [
    'Focus question: ' + topic,
    'Source statement: ' + source,
    'Study prompt: identify the ' + steps.map(s => s.toLowerCase()).join(', ') + ' in the explanation.',
  ]
  if (level === 'Advanced') notes.push('Extension: evaluate assumptions and limitations in this explanation.')
  if (level === 'Beginner') notes.push('Practice: explain the main idea in your own words.')
  return { title: topic, subject: match?.[0] || 'General study', kind,
    summary: 'Offline study scaffold for “' + topic + '”. Add a fuller explanation or enable an AI provider for subject-specific detail.', steps: dynamicSteps, notes, cards: [{ front: 'What is the focus of this lesson?', back: topic },
      { front: 'What source statement should you revisit?', back: source }],
    quiz: [{ question: 'Which topic does this lesson focus on?', choices: [topic, 'A different topic'], answer: 0, explanation: 'The lesson was created from your input.' }],
    level, source: 'offline' }
}
export async function generateSpec(input, level, useAI = true) {
  if (useAI) {
    const status = await fetch('/api/status').then(r => r.json()).catch(() => ({ configured: false }))
    if (status.configured) {
      const response = await fetch('/api/explain', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ input, level }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'AI generation failed. Try the offline option.')
      return { ...data, source: 'ai', level }
    }
  }
  const spec=offlineSpec(input, level)
  const prompt=level==='Beginner'?'Practice: explain the central idea in your own words.'
    : level==='Advanced'?'Extension: examine the assumptions and limits of this explanation.':null
  return prompt ? {...spec,notes:[...spec.notes,prompt]} : spec
}
export function readStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem('visiolearn:' + key)) ?? fallback } catch { return fallback }
}
export function writeStore(key, value) {
  localStorage.setItem('visiolearn:' + key, JSON.stringify(value))
}
export function getRoom(code) { return readStore('room:' + code.toUpperCase(), null) }
export function sendRoom(room) {
  writeStore('room:' + room.code, room)
  if ('BroadcastChannel' in window) {
    const channel = new BroadcastChannel('visiolearn-rooms')
    channel.postMessage(room)
    channel.close()
  }
}
export function watchRoom(code, callback) {
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('visiolearn-rooms') : null
  if (channel) channel.onmessage = e => { if (e.data.code === code) callback(e.data) }
  const storage = e => { if (e.key === 'visiolearn:room:' + code && e.newValue) callback(JSON.parse(e.newValue)) }
  window.addEventListener('storage', storage)
  const current=getRoom(code)
  if (current) callback(current)
  return () => { channel?.close(); window.removeEventListener('storage', storage) }
}
