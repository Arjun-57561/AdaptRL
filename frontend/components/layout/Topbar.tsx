"use client"

import { useEffect, useState } from "react"
import { WsStatus } from "@/lib/websocket"
import LiveBadge from "@/components/ui/LiveBadge"

interface TopbarProps {
  wsStatus: WsStatus
  lastTick: string | null
}

function msAgo(iso: string | null): number | null {
  if (!iso) return null
  return Date.now() - new Date(iso).getTime()
}

export default function Topbar({ wsStatus, lastTick }: TopbarProps) {
  const [msDisplay, setMsDisplay] = useState<number | null>(null)

  useEffect(() => {
    const ms = msAgo(lastTick)
    setMsDisplay(ms)
    const interval = setInterval(() => {
      setMsDisplay(msAgo(lastTick))
    }, 500)
    return () => clearInterval(interval)
  }, [lastTick])

  return (
    <header className="topbar">
      <div>
        <div style={{ fontWeight: 800 }}>Adaptive VR Training System</div>
        <div className="muted" style={{ fontSize: 13 }}>RL-driven difficulty adjustment with biometric feedback</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {msDisplay && wsStatus === "live" && (
          <span className="muted" style={{ fontSize: 12 }}>Updated {msDisplay}ms ago</span>
        )}
        <LiveBadge status={wsStatus} lastTickMs={msDisplay ?? undefined} />
      </div>
    </header>
  )
}
