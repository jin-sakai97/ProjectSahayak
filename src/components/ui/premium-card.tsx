'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PremiumCardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  glow?: boolean
  glass?: boolean
  gradient?: boolean
}

export function PremiumCard({
  children,
  className,
  hover = true,
  glow = false,
  glass = false,
  gradient = false,
}: PremiumCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={hover ? { y: -8, scale: 1.02 } : {}}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-border/50 bg-card/80 backdrop-blur-xl',
        'transition-all duration-300 ease-out',
        glow && 'shadow-glow animate-glow',
        glass && 'glass',
        'shadow-lg hover:shadow-2xl',
        className
      )}
    >
      {/* Gradient Border Effect */}
      {gradient && (
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/20 via-transparent to-secondary/20 p-[1px]">
          <div className="h-full w-full rounded-2xl bg-card/90 backdrop-blur-xl" />
        </div>
      )}
      
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-4 right-4 w-2 h-2 bg-primary/30 rounded-full"
          animate={{ 
            scale: [1, 1.5, 1],
            opacity: [0.3, 0.7, 0.3]
          }}
          transition={{ 
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-6 left-6 w-1 h-1 bg-secondary/40 rounded-full"
          animate={{ 
            scale: [1, 2, 1],
            opacity: [0.2, 0.6, 0.2]
          }}
          transition={{ 
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
        />
      </div>
      
      {/* Content */}
      <div className="relative p-6">
        {children}
      </div>
      
      {/* Hover Glow Effect */}
      <motion.div
        className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/10 to-secondary/10 opacity-0"
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      />
    </motion.div>
  )
}

export function PremiumCardHeader({ children, className }: { children: ReactNode, className?: string }) {
  return (
    <div className={cn("flex flex-col space-y-1.5 p-6 pb-0", className)}>
      {children}
    </div>
  )
}

export function PremiumCardTitle({ children, className }: { children: ReactNode, className?: string }) {
  return (
    <h3 className={cn("text-2xl font-display font-semibold leading-none tracking-tight", className)}>
      {children}
    </h3>
  )
}

export function PremiumCardDescription({ children, className }: { children: ReactNode, className?: string }) {
  return (
    <p className={cn("text-sm text-muted-foreground", className)}>
      {children}
    </p>
  )
}

export function PremiumCardContent({ children, className }: { children: ReactNode, className?: string }) {
  return (
    <div className={cn("p-6 pt-0", className)}>
      {children}
    </div>
  )
}

export function PremiumCardFooter({ children, className }: { children: ReactNode, className?: string }) {
  return (
    <div className={cn("flex items-center p-6 pt-0", className)}>
      {children}
    </div>
  )
}
