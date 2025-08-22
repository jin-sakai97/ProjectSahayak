'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PremiumButtonProps {
  children: ReactNode
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
  disabled?: boolean
  loading?: boolean
  icon?: ReactNode
  onClick?: () => void
}

export function PremiumButton({
  children,
  className,
  size = 'md',
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  onClick,
}: PremiumButtonProps) {
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
    xl: 'px-10 py-5 text-xl',
  }

  const variantClasses = {
    primary: 'bg-gradient-primary hover:shadow-glow',
    secondary: 'bg-gradient-secondary hover:shadow-glow',
    success: 'bg-gradient-success hover:shadow-glow',
    warning: 'bg-gradient-warning hover:shadow-glow',
    danger: 'bg-gradient-danger hover:shadow-glow',
  }

  return (
    <motion.button
      initial={{ scale: 1 }}
      whileHover={{ scale: disabled ? 1 : 1.05 }}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        'relative overflow-hidden rounded-xl font-medium text-white transition-all duration-300',
        'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'flex items-center justify-center gap-2',
        'shadow-lg hover:shadow-2xl',
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
    >
      {/* Gradient Overlay */}
      <motion.div
        className="absolute inset-0 bg-white/20 opacity-0"
        whileHover={{ opacity: disabled ? 0 : 1 }}
        transition={{ duration: 0.3 }}
      />
      
      {/* Shimmer Effect */}
      <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full animate-shimmer" />
      </div>
      
      {/* Content */}
      <div className="relative flex items-center gap-2">
        {loading ? (
          <div className="loading-dots">
            <div></div>
            <div></div>
            <div></div>
          </div>
        ) : (
          <>
            {icon && <span className="w-5 h-5">{icon}</span>}
            {children}
          </>
        )}
      </div>
    </motion.button>
  )
}
