import { useState, useEffect, useRef, RefObject } from 'react'

interface ParallaxOptions {
  speed?: number // How fast the parallax effect moves (0.1 to 1)
  direction?: 'up' | 'down'
  disabled?: boolean
}

interface ParallaxResult {
  ref: RefObject<HTMLDivElement | null>
  transform: string
  opacity: number
}

export function useParallax(options: ParallaxOptions = {}): ParallaxResult {
  const { speed = 0.3, direction = 'up', disabled = false } = options
  const ref = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState('translateY(0px)')
  const [opacity, setOpacity] = useState(1)

  useEffect(() => {
    if (disabled) return

    const handleScroll = () => {
      if (!ref.current) return

      const rect = ref.current.getBoundingClientRect()
      const windowHeight = window.innerHeight
      const elementTop = rect.top
      const elementHeight = rect.height

      // Calculate how far into view the element is
      const scrollProgress = 1 - (elementTop / windowHeight)

      // Calculate offset based on scroll position
      const offset = scrollProgress * 100 * speed
      const actualOffset = direction === 'up' ? -offset : offset

      setTransform(`translateY(${actualOffset}px)`)

      // Calculate opacity fade as element goes out of view
      const fadeStart = -elementHeight * 0.3
      const fadeEnd = -elementHeight
      if (elementTop < fadeStart && elementTop > fadeEnd) {
        const fadeProgress = (elementTop - fadeStart) / (fadeEnd - fadeStart)
        setOpacity(1 - fadeProgress)
      } else if (elementTop <= fadeEnd) {
        setOpacity(0)
      } else {
        setOpacity(1)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll() // Initial call

    return () => window.removeEventListener('scroll', handleScroll)
  }, [speed, direction, disabled])

  return { ref, transform, opacity }
}

// Simple parallax background hook
export function useParallaxBackground(speed: number = 0.5): string {
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY
      setOffset(scrollY * speed)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [speed])

  return `translateY(${offset}px)`
}
