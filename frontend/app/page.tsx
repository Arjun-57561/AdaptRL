"use client"

import { useState } from "react"
import { WsStatus } from "@/lib/websocket"
import { SeriesPoint } from "@/lib/types"
import Sidebar from "@/components/layout/Sidebar"
import Topbar from "@/components/layout/Topbar"
import RouteContent from "@/components/pages/RouteContent"
import {
  initialLive,
  RewardWeights,
  useLiveSocket,
  usePageTitle,
  useRewardPreview,
  useRouteSync,
  useSessionTimer,
  useTimerLabel,
} from "@/lib/pageHooks"

export default function Page() {
  const [route, setRoute] = useState("dashboard")
  const [live, setLive] = useState(initialLive)
  const [logs, setLogs] = useState<string[]>([])
  const [series, setSeries] = useState<SeriesPoint[]>([])
  const [seconds, setSeconds] = useState(0)
  const [wsStatus, setWsStatus] = useState<WsStatus>("connecting")
  const [weights, setWeights] = useState<RewardWeights>({ alpha: 0.5, beta: 0.3, gamma: 0.2, delta: 0.4 })
  const [rewardPreview, setRewardPreview] = useState(0)
  const [selectedAction, setSelectedAction] = useState({ enemy: "+5", complexity: "HIGH", hints: "NONE" })

  useRouteSync(setRoute)
  usePageTitle(route)
  useLiveSocket(setLive, setLogs, setSeries, setWsStatus)
  useSessionTimer(setSeconds)
  useRewardPreview(route, live, weights, setRewardPreview)
  const timer = useTimerLabel(seconds)

  return (
    <div className="app-shell">
      <Sidebar route={route} />
      <main className="main">
        <Topbar wsStatus={wsStatus} lastTick={live.last_tick ?? null} />
        <div className="content">
          <RouteContent
            route={route}
            live={live}
            logs={logs}
            series={series}
            timer={timer}
            wsStatus={wsStatus}
            weights={weights}
            setWeights={setWeights}
            rewardPreview={rewardPreview}
            selectedAction={selectedAction}
            setSelectedAction={setSelectedAction}
          />
        </div>
      </main>
    </div>
  )
}
