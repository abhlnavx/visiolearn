import { useEffect, useRef, useState } from 'react'

export function useSpeechRecognition(onFinal) {
  const [listening, setListening] = useState(false)
  const [starting, setStarting] = useState(false)
  const [interim, setInterim] = useState('')
  const [supported] = useState(() => Boolean(window.SpeechRecognition || window.webkitSpeechRecognition))
  const [error, setError] = useState('')
  const recRef = useRef(null)
  const shouldListen = useRef(false)
  const retryTimer = useRef(null)
  const retries = useRef(0)
  const onFinalRef = useRef(onFinal)
  useEffect(() => { onFinalRef.current = onFinal }, [onFinal])

  useEffect(() => () => {
    shouldListen.current = false
    clearTimeout(retryTimer.current)
    const recognition = recRef.current
    recRef.current = null
    try { recognition?.abort() } catch { /* Already stopped. */ }
  }, [])

  const start = () => {
    if (shouldListen.current) return
    setError('')
    const SpeechApi = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!window.isSecureContext) {
      setError('Microphone transcription requires HTTPS or localhost. You can still type a lesson.')
      return
    }
    if (!SpeechApi) {
      setError('Speech recognition is unavailable in this browser. Try Chrome or Edge, or type a lesson.')
      return
    }
    let recognition
    try { recognition = new SpeechApi() } catch {
      setError('Speech recognition could not start. Try another browser or type a lesson.')
      return
    }
    recRef.current = recognition
    shouldListen.current = true
    retries.current = 0
    setStarting(true)
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognition.onstart = () => {
      if (recRef.current !== recognition || !shouldListen.current) return
      setStarting(false)
      setListening(true)
    }
    recognition.onresult = event => {
      if (recRef.current !== recognition || !shouldListen.current) return
      retries.current = 0
      let interimText = '', finalText = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0].transcript
        if (event.results[i].isFinal) finalText += chunk
        else interimText += chunk
      }
      setInterim(interimText)
      if (finalText.trim()) onFinalRef.current?.(finalText.trim())
    }
    recognition.onerror = event => {
      if (recRef.current !== recognition || !shouldListen.current) return
      if (event.error === 'no-speech') return
      const messages = {
        'not-allowed': 'Microphone permission was denied. Allow microphone access in your browser settings, then retry.',
        'service-not-allowed': 'The browser speech service is unavailable. Try Chrome or Edge, or type a lesson.',
        network: 'The browser speech service could not connect. Check your internet connection and retry, or type a lesson.',
        'audio-capture': 'No microphone could be accessed. Check your input device and browser permissions, then retry.',
        'language-not-supported': 'English speech recognition is unavailable in this browser. You can type a lesson instead.',
        aborted: 'Microphone transcription stopped. Start it again to retry.',
      }
      shouldListen.current = false
      setStarting(false)
      setListening(false)
      setInterim('')
      setError(messages[event.error] || 'Speech recognition stopped. Retry or type a lesson.')
    }
    recognition.onend = () => {
      if (recRef.current !== recognition) return
      setListening(false)
      setStarting(false)
      setInterim('')
      if (!shouldListen.current) { recRef.current = null; return }
      if (retries.current >= 3) {
        shouldListen.current = false
        recRef.current = null
        setError('Speech recognition ended without a result. Start the microphone again to retry.')
        return
      }
      retries.current += 1
      setStarting(true)
      retryTimer.current = setTimeout(() => {
        if (!shouldListen.current || recRef.current !== recognition) return
        try { recognition.start() } catch {
          shouldListen.current = false
          recRef.current = null
          setStarting(false)
          setError('Speech recognition could not restart. Start the microphone again to retry.')
        }
      }, 500 * retries.current)
    }
    try { recognition.start() } catch {
      shouldListen.current = false
      recRef.current = null
      setStarting(false)
      setListening(false)
      setError('The microphone could not start. Check browser permissions and retry.')
    }
  }
  const stop = () => {
    shouldListen.current = false
    clearTimeout(retryTimer.current)
    const recognition = recRef.current
    recRef.current = null
    try { recognition?.stop() } catch { /* Already stopped. */ }
    setStarting(false)
    setListening(false)
    setInterim('')
  }
  return { listening, starting, interim, supported, error, start, stop }
}
