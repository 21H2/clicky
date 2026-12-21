import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'

export default function Downloads() {
  const [report, setReport] = useState<{
    count: number
    through: string
    npm: number
    website: number
    shadcn: number
    since: string | null
  } | null>(null)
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
        const { count, through, npm, website, shadcn, since } = await response.json()
        if (
          ![count, npm, website, shadcn].every((n) => Number.isSafeInteger(n) && n >= 0) ||
          count !== npm + website + shadcn ||
          (since !== null && !Number.isFinite(Date.parse(since))) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(through)
        )
          throw new Error()
        if (controller.signal.aborted) return
        setReport({ count, through, npm, website, shadcn, since })
        setFailed(false)
        timer = setTimeout(load, 300000)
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
    ? number +
      ' ' +
      label +
      ' tracked · ' +
      report.npm.toLocaleString('en-US') +
      ' npm through ' +
      report.through +
      ' UTC · ' +
      report.website.toLocaleString('en-US') +
      ' website · ' +
      report.shadcn.toLocaleString('en-US') +
      ' shadcn' +
      (report.since ? ' (direct counts since ' + report.since.slice(0, 10) + ' UTC)' : '')
    : failed
      ? '– downloads unavailable'
      : '– downloads loading'
  return (
    <a
      className="counter"
      href="https://www.npmjs.com/package/@mushe/clicky"
      title={title}
      aria-label={title}
    >
      <Download size={13} aria-hidden="true" />
      <b>{number}</b> <span>{label}</span>
    </a>
  )
}
