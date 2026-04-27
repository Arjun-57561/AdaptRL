"use client"

import { motion } from "framer-motion"
import { useEffect, useRef, useState } from "react"

interface AnimatedNumberProps {
  value: number | string
  className?: string
  decimals?: number
}

export default function AnimatedNumber({ value, className = "", decimals = 0 }: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(value)
  const [flash, setFlash] = useState<"up" | "down" | null>(null)
  const prevRef = useRef<number | string>(value)

  useEffect(() => {
    const numValue = typeof value === "number" ? value : parseFloat(value as string)
    const prevNum = typeof prevRef.current === "number" ? prevRef.current : parseFloat(prevRef.current as string)

    if (numValue > prevNum) {
      setFlash("up")
    } else if (numValue < prevNum) {
      setFlash("down")
    }

    prevRef.current = value
    setDisplayValue(value)

    if (flash) {
      const timer = setTimeout(() => setFlash(null), 600)
      return () => clearTimeout(timer)
    }
  }, [value, flash])

  const formattedValue = typeof displayValue === "number"
    ? displayValue.toFixed(decimals)
    : displayValue

  return (
    <motion.span
      key={`${displayValue}-${flash}`}
      initial={{ opacity: 0.5, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
      className={className}
      style={{
        color: flash === "up"
          ? "var(--accent-green)"
          : flash === "down"
          ? "var(--accent-red)"
          : undefined,
        textShadow: flash === "up"
          ? "0 0 16px rgba(0,255,136,0.5)"
          : flash === "down"
          ? "0 0 16px rgba(255,71,87,0.5)"
          : undefined,
        transition: "color 0.3s, text-shadow 0.3s",
      }}
    >
      {formattedValue}
    </motion.span>
  )
}
