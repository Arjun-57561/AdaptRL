"use client"

import { motion } from "framer-motion"

type Status = "live" | "reconnecting" | "offline"

interface GlowPulseProps {
  status: Status
  size?: number
}

const statusConfig: Record<Status, { color: string }> = {
  live: { color: "var(--accent-green)" },
  reconnecting: { color: "var(--accent-gold)" },
  offline: { color: "var(--accent-red)" },
}

export default function GlowPulse({ status, size = 8 }: GlowPulseProps) {
  const cfg = statusConfig[status]

  if (status === "reconnecting") {
    return (
      <motion.div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: cfg?.color || "var(--accent-gold)",
          display: "inline-block",
        }}
        animate={{ scale: [0.8, 1.2, 0.8] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      />
    )
  }

  if (status === "offline") {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: cfg?.color || "var(--accent-red)",
          display: "inline-block",
          animation: "shake 4s ease-in-out infinite",
        }}
      />
    )
  }

  // live status with pulse
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: cfg?.color || "var(--accent-green)",
        display: "inline-block",
        animation: "pulse 1.8s infinite",
      }}
    />
  )
}
