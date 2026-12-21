import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'

export default function Downloads() {
  const [report, setReport] = useState<{ count: number; through: string } | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    async function load() {
      try {
        const response = await fetch('/api/downloads', {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(9000)]),
        })
        if (!response.ok) throw new Error()
        const { count, through } = await response.json()
        if (!Number.isSafeInteger(count) || count < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(through))
          throw new Error()
        if (controller.signal.aborted) return
        setReport({ count, through })
        setFailed(false)
        timer = setTimeout(load, 3600000)
      } catch {
        if (controller.signal.aborted) return
        setFailed(true)
        timer = setTimeout(load, 300000)
      }
    }
    void load()
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [])
  const number = report?.count.toLocaleString('en-US') ?? '–'
  const label = report?.count === 1 ? 'download' : 'downloads'
  const title = report
    ? number + ' ' + label + ' on npm since launch through ' + report.through + ' UTC'
    : failed ? '– downloads on npm unavailable' : '– downloads on npm loading'
  return (
    <a
      className="counter"
      href="https://www.npmjs.com/package/@mushe/clicky"
      title={title}
      aria-label={title}
    >
      <Download size={13} aria-hidden="true" />
      <b>{number}</b>{' '}
      <span>{label}</span>
    </a>
  )
}
