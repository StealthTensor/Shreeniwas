import { useCallback, useLayoutEffect, useRef, useState } from 'react'

/** Element width/height via ResizeObserver. */
export function useMeasure<T extends Element>(): [(node: T | null) => void, { width: number; height: number }] {
  const [size, setSize] = useState({ width: 0, height: 0 })
  const observer = useRef<ResizeObserver | null>(null)
  const nodeRef = useRef<T | null>(null)

  const ref = useCallback((node: T | null) => {
    observer.current?.disconnect()
    nodeRef.current = node
    if (!node) return
    observer.current = new ResizeObserver(([entry]) => {
      if (!entry) return
      const { width, height } = entry.contentRect
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
    })
    observer.current.observe(node)
  }, [])

  useLayoutEffect(() => () => observer.current?.disconnect(), [])
  return [ref, size]
}
