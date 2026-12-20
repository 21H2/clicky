import { useEffect, useRef, useState } from 'react'

// CounterAPI buffers increments. Keep a monotonic display floor, and serialize
// reads with writes so an older response cannot erase a more recent click.
export function useCounter() {
  const [count, setCount] = useState<number | null>(null)
  const [status, setStatus] = useState('Connecting to the global counter')
  const submit = useRef(() => {})
  useEffect(() => {
    let active = true,
      busy = false,
      pending = 0,
      failures = 0,
      pauseUntil = 0
    let known: number | null = null,
      floor = 0,
      missed = 0
    let wake: ReturnType<typeof setTimeout>
    const local = location.protocol === 'file:'
    const controller = new AbortController()
    function display() {
      setCount(known === null ? floor || null : Math.max(floor, known))
      setStatus(
        local
          ? 'Local clicks only'
          : missed
            ? 'Some clicks could not be synced'
            : failures
              ? 'Counter delayed. Showing local feedback'
              : pending
                ? 'Syncing clicks'
                : 'Global control interactions',
      )
    }
    function schedule() {
      clearTimeout(wake)
      if (!active || local) return
      const delay = Math.max(pauseUntil - Date.now(), pending ? 180 : 30000)
      wake = setTimeout(() => void sync(), delay)
    }
    async function sync() {
      if (busy || !active || local) return
      if (Date.now() < pauseUntil || (!pending && document.hidden)) {
        schedule()
        return
      }
      busy = true
      const write = pending > 0 && known !== null
      try {
        const r = await fetch('/api/counter', {
          method: write ? 'POST' : 'GET',
          headers: write ? { 'X-Clicky': '1' } : {},
          cache: 'no-store',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
        })
        if (!active) return
        if (r.status === 429 || r.status === 503) {
          failures++
          pauseUntil = Date.now() + 1000 * Math.max(1, Number(r.headers.get('Retry-After')) || 30)
          return
        }
        if (!r.ok) throw new Error()
        const { count: next } = await r.json()
        if (!active) return
        if (!Number.isSafeInteger(next) || next < 0) throw new Error()
        if (known === null) floor = next + pending
        known = Math.max(known ?? 0, next)
        if (write) pending--
        floor = Math.max(floor, known + pending)
        failures = 0
      } catch {
        if (!active) return
        // A timed-out /up may already have succeeded. Re-read instead of
        // replaying an uncertain mutation, which would double-count it.
        if (write) {
          pending--
          missed++
        }
        failures++
        pauseUntil = Date.now() + Math.min(60000, 1000 * 2 ** Math.min(6, failures))
      } finally {
        busy = false
        if (active) {
          display()
          schedule()
        }
      }
    }
    submit.current = () => {
      floor++
      if (!local) {
        if (pending < 120) pending++
        else missed++
      }
      display()
      if (!busy && pending === 1) void sync()
    }
    if (local) display()
    else void sync()
    function refresh() {
      if (!document.hidden) void sync()
    }
    window.addEventListener('online', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      active = false
      clearTimeout(wake)
      controller.abort()
      window.removeEventListener('online', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return { count, status, hit: () => submit.current() }
}
