"use client"

import { WsStatus } from "@/lib/websocket"
import GlowPulse from "./GlowPulse"

interface LiveBadgeProps {
  status: WsStatus
  label?: string
  lastTickMs?: number
}

const statusLabel: Record<WsStatus, string> = {
  live: "LIVE",
  connecting: "CONNECTING",
  reconnecting: "RECONNECTING",
  offline: "OFFLINE",
}

const statusConfig: Record<WsStatus, { bg: string; border: string }> = {
  live: {
    bg: "rgba(0,255,136,0.12)",
    border: "rgba(0,255,136,0.18)",
  },
  connecting: {
    bg: "rgba(255,215,0,0.10)",
    border: "rgba(255,215,0,0.18)",
  },
  reconnecting: {
    bg: "rgba(255,215,0,0.10)",
    border: "rgba(255,215,0,0.18)",
  },
  offline: {
    bg: "rgba(255,71,87,0.10)",
    border: "rgba(255,71,87,0.18)",
  },
}

export default function LiveBadge({ status, label, lastTickMs }: LiveBadgeProps) {
  const cfg = statusConfig[status]
  const displayLabel = label ?? statusLabel[status]
  const fullLabel = lastTickMs && status === "live"
    ? `${displayLabel} • Updated ${lastTickMs}ms ago`
    : displayLabel

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 10px",
        borderRadius: 999,
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        fontSize: 12,
        fontWeight: 700,
        color: status === "live"
          ? "var(--accent-green)"
          : status === "offline"
          ? "var(--accent-red)"
          : "var(--accent-gold)",
      }}
    >
      <GlowPulse status={status} size={8} />
      {fullLabel}
    </div>
  )
}
