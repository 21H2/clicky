// Adapted from Stick It Up by Samiran De (MIT). See LICENSE.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
const EASE_OUT = 'cubic-bezier(0.2, 0.8, 0.2, 1)'

export function useInView({
  threshold = 0.05,
  rootMargin = '250px 0px 100px 0px',
  animateOnLoad = true,
  loadDelay = 180,
}: {
  threshold?: number
  rootMargin?: string
  animateOnLoad?: boolean
  loadDelay?: number
} = {}) {
  const ref = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    let timer: NodeJS.Timeout | null = null
    if (animateOnLoad) {
      timer = setTimeout(() => {
        setInView(true)
      }, loadDelay)
    }

    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      queueMicrotask(() => setInView(true))
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { threshold, rootMargin },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      if (timer) clearTimeout(timer)
    }
  }, [threshold, rootMargin, animateOnLoad, loadDelay])

  return [ref, inView] as const
}

export function MotionBlur({
  inView,
  delay = 0,
  blur = 8,
  children,
  className = '',
}: {
  inView: boolean
  delay?: number
  blur?: number
  children: ReactNode
  className?: string
}) {
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    if (inView) {
      const t = setTimeout(() => setSettled(true), delay + 850)
      return () => clearTimeout(t)
    }
  }, [inView, delay])

  return (
    <div
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translate3d(0, 0, 0)' : 'translate3d(0, 24px, 0)',
        filter: settled ? 'none' : inView ? 'blur(0px)' : `blur(${blur}px)`,
        transition: settled
          ? 'none'
          : `opacity 650ms ${EASE_OUT} ${delay}ms, transform 750ms ${EASE_OUT} ${delay}ms, filter 650ms ${EASE_OUT} ${delay}ms`,
        willChange: settled ? 'auto' : 'opacity, transform',
      }}
    >
      {children}
    </div>
  )
}
