"use client"

import { motion } from "framer-motion"
import { ReactNode } from "react"

interface GlassCardProps {
  children: ReactNode
  className?: string
  glowColor?: string
}

export default function GlassCard({ children, className = "", glowColor = "var(--accent-cyan)" }: GlassCardProps) {
  const glowShadow = glowColor === "var(--accent-cyan)"
    ? "0 0 20px rgba(0,212,255,0.2)"
    : glowColor === "var(--accent-red)"
    ? "0 0 20px rgba(255,71,87,0.2)"
    : glowColor === "var(--accent-green)"
    ? "0 0 20px rgba(0,255,136,0.2)"
    : "0 0 20px rgba(255,215,0,0.2)"

  return (
    <motion.div
      className={`glass-card ${className}`}
      whileHover={{ y: -2, boxShadow: glowShadow }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      style={{
        backdropFilter: "var(--blur)",
        background: "var(--glass-bg)",
        border: "1px solid var(--glass-border)",
        borderRadius: "var(--radius-lg)",
        padding: "18px",
      }}
    >
      {children}
    </motion.div>
  )
}
