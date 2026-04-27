"use client"

import PageTransition from "@/components/ui/PageTransition"
import DashboardPage from "./DashboardPage"
import AgentPage from "./AgentPage"
import BiometricsPage from "./BiometricsPage"
import ComparePage from "./ComparePage"
import MdpPage from "./MdpPage"
import ReportPage from "./ReportPage"
import { LivePayload, SeriesPoint } from "@/lib/types"
import { WsStatus } from "@/lib/websocket"
import { RewardWeights } from "@/lib/pageHooks"

interface Props {
  route: string
  live: LivePayload
  logs: string[]
  series: SeriesPoint[]
  timer: string
  wsStatus: WsStatus
  weights: RewardWeights
  setWeights: (w: RewardWeights) => void
  rewardPreview: number
  selectedAction: { enemy: string; complexity: string; hints: string }
  setSelectedAction: (a: { enemy: string; complexity: string; hints: string }) => void
}

export default function RouteContent({
  route,
  live,
  logs,
  series,
  timer,
  wsStatus,
  weights,
  setWeights,
  rewardPreview,
  selectedAction,
  setSelectedAction,
}: Props) {
  if (series.length === 0) {
    return <div className="skeleton" style={{ height: 320, borderRadius: 12 }} />
  }

  return (
    <PageTransition routeKey={route}>
      {route === "dashboard" && <DashboardPage live={live} series={series} timer={timer} wsStatus={wsStatus} />}
      {route === "agent" && <AgentPage series={series} logs={logs} />}
      {route === "biometrics" && <BiometricsPage live={live} series={series} wsStatus={wsStatus} />}
      {route === "compare" && <ComparePage />}
      {route === "mdp" && (
        <MdpPage
          live={live}
          weights={weights}
          setWeights={setWeights}
          rewardPreview={rewardPreview}
          selectedAction={selectedAction}
          setSelectedAction={setSelectedAction}
        />
      )}
      {route === "report" && <ReportPage />}
    </PageTransition>
  )
}
