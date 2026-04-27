"use client"

import { motion } from "framer-motion"
import GlassCard from "./GlassCard"
import AnimatedNumber from "./AnimatedNumber"

interface KpiCardProps {
  label: string
  value: number | string
  sub: string
  color?: string
  previousValue?: number
}

export default function KpiCard({ label, value, sub, color = "var(--accent-cyan)", previousValue }: KpiCardProps) {
  const numValue = typeof value === "number" ? value : parseFloat(value as string)

  return (
    <GlassCard glowColor={color}>
      <div className="muted" style={{ fontSize: 12 }}>{label}</div>
      <div
        className="kpi-value mono"
        style={{
          fontSize: 32,
          fontWeight: 800,
          marginTop: 12,
          borderLeft: `3px solid ${color}`,
          paddingLeft: 12,
        }}
      >
        <AnimatedNumber value={value} decimals={typeof value === "string" ? 0 : 3} />
      </div>
      <motion.div
        className="kpi-sub"
        animate={{ color: "var(--text-muted)" }}
        transition={{ duration: 0.3 }}
        style={{ marginTop: 8, fontSize: 14 }}
      >
        {sub}
      </motion.div>
    </GlassCard>
  )
}
