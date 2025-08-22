'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Star, Sparkles, Heart } from 'lucide-react'

interface TrailPoint {
  id: number
  x: number
  y: number
  icon: 'star' | 'sparkles' | 'heart'
  opacity: number
}

export function MouseTrail() {
  const [trail, setTrail] = useState<TrailPoint[]>([])
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    let trailId = 0

    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX
      const y = e.clientY
      
      setMousePosition({ x, y })

      // Add new trail point
      const icons: ('star' | 'sparkles' | 'heart')[] = ['star', 'sparkles', 'heart']
      const randomIcon = icons[Math.floor(Math.random() * icons.length)]
      
      const newPoint: TrailPoint = {
        id: trailId++,
        x,
        y,
        icon: randomIcon,
        opacity: 1
      }

      setTrail(prev => [...prev.slice(-15), newPoint]) // Keep last 15 points
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  const getIconComponent = (icon: string) => {
    switch (icon) {
      case 'star':
        return <Star className="w-4 h-4" />
      case 'sparkles':
        return <Sparkles className="w-4 h-4" />
      case 'heart':
        return <Heart className="w-4 h-4" />
      default:
        return <Star className="w-4 h-4" />
    }
  }

  const getIconColor = (icon: string) => {
    switch (icon) {
      case 'star':
        return 'text-yellow-400'
      case 'sparkles':
        return 'text-blue-400'
      case 'heart':
        return 'text-pink-400'
      default:
        return 'text-yellow-400'
    }
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-10">
      {trail.map((point, index) => (
        <motion.div
          key={point.id}
          initial={{ 
            x: point.x, 
            y: point.y, 
            opacity: 1,
            scale: 0,
            rotate: 0
          }}
          animate={{ 
            x: point.x + (Math.random() - 0.5) * 20,
            y: point.y + (Math.random() - 0.5) * 20,
            opacity: 0,
            scale: [0, 1, 0.8],
            rotate: [0, 180, 360]
          }}
          transition={{ 
            duration: 2,
            ease: "easeOut"
          }}
          className={`absolute ${getIconColor(point.icon)}`}
          style={{
            transform: 'translate(-50%, -50%)'
          }}
        >
          {getIconComponent(point.icon)}
        </motion.div>
      ))}
    </div>
  )
}
