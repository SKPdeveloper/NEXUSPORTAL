import { ReactNode, useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

interface ParallaxHeroProps {
  children: ReactNode
  backgroundImage?: string
  overlayGradient?: string
  className?: string
  parallaxSpeed?: number
  minHeight?: string
}

export function ParallaxHero({
  children,
  backgroundImage,
  overlayGradient = 'from-brand-600/90 via-brand-700/85 to-purple-900/90',
  className,
  parallaxSpeed = 0.4,
  minHeight = '300px',
}: ParallaxHeroProps) {
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const parallaxOffset = scrollY * parallaxSpeed

  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{ minHeight }}
    >
      {/* Background image with parallax */}
      {backgroundImage && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${backgroundImage})`,
            transform: `translateY(${parallaxOffset}px) scale(1.1)`,
            willChange: 'transform',
          }}
        />
      )}

      {/* Gradient overlay */}
      <div
        className={cn(
          'absolute inset-0 bg-gradient-to-br',
          overlayGradient
        )}
      />

      {/* Decorative elements */}
      <div className="absolute inset-0 bg-grid-white/10" />
      <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-3xl animate-pulse-soft" />
      <div
        className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-white/20 blur-3xl animate-pulse-soft"
        style={{ animationDelay: '1s' }}
      />

      {/* Floating particles */}
      <div className="absolute top-1/4 left-1/4 h-2 w-2 rounded-full bg-white/30 animate-float" />
      <div
        className="absolute top-1/3 right-1/3 h-3 w-3 rounded-full bg-white/20 animate-float"
        style={{ animationDelay: '0.5s' }}
      />
      <div
        className="absolute bottom-1/3 right-1/4 h-2 w-2 rounded-full bg-white/25 animate-float"
        style={{ animationDelay: '1s' }}
      />

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  )
}

// Background images for different sections
export const heroBackgrounds = {
  dashboard: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=1920&h=600&fit=crop',
  documents: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=1920&h=600&fit=crop',
  projects: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1920&h=600&fit=crop',
  tickets: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=1920&h=600&fit=crop',
  analytics: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1920&h=600&fit=crop',
  catalog: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1920&h=600&fit=crop',
  orders: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1920&h=600&fit=crop',
  kb: 'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?w=1920&h=600&fit=crop',
  profile: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1920&h=600&fit=crop',
  clients: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=1920&h=600&fit=crop',
  services: 'https://images.unsplash.com/photo-1553028826-f4804a6dba3b?w=1920&h=600&fit=crop',
}
