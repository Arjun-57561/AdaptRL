"use client"

import { motion } from "framer-motion"
import { ReactNode, useEffect, useRef, useState } from "react"

interface FluidChartWrapperProps {
  children: ReactNode
  height?: number
  title?: string
}

export default function FluidChartWrapper({ children, height = 320, title }: FluidChartWrapperProps) {
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0 }}
      animate={isVisible ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: 0.4 }}
      style={{
        background: "linear-gradient(180deg, var(--bg-card), var(--bg-surface-2))",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        padding: "18px",
        height: height + 60,
      }}
    >
      {title && (
        <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>
          {title}
        </div>
      )}
      <div style={{ height }}>
        {children}
      </div>
    </motion.div>
  )
}
