"use client"

import KpiCard from "@/components/ui/KpiCard"
import LiveBadge from "@/components/ui/LiveBadge"
import FluidChartWrapper from "@/components/ui/FluidChartWrapper"
import { LivePayload, SeriesPoint } from "@/lib/types"
import { WsStatus } from "@/lib/websocket"
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, CartesianGrid, Legend
} from "recharts"

interface Props {
  live: LivePayload
  series: SeriesPoint[]
  timer: string
  wsStatus: WsStatus
}

export default function DashboardPage({ live, series, timer, wsStatus }: Props) {
  const rewardCurves = Array.from({ length: 12 }, (_, i) => ({
    ep: i * 100,
    PPO: +(0.1 + i * 0.065 + (i > 6 ? 0.08 : 0)).toFixed(2),
    A2C: +(0.08 + i * 0.05 + (i % 3 === 0 ? 0.02 : -0.01)).toFixed(2),
    SAC: +(0.12 + i * 0.058 + (i < 4 ? 0.05 : 0)).toFixed(2),
  }))

  const radarData = [
    { subject: "Accuracy", Early: 45, Converged: 88 },
    { subject: "Reaction", Early: 38, Converged: 81 },
    { subject: "HeartRate", Early: 52, Converged: 76 },
    { subject: "EEG", Early: 41, Converged: 79 },
    { subject: "Error", Early: 33, Converged: 73 },
    { subject: "Gaze", Early: 36, Converged: 75 },
  ]

  return (
    <>
      <div>
        <h1 className="page-title">Dashboard</h1>
        <div className="muted">Real-time overview of adaptive RL-assisted VR training</div>
      </div>

      <div className="grid-4">
        <KpiCard
          label="Training Episodes"
          value={live.episode.toLocaleString()}
          sub="+48 today"
          color="var(--accent-cyan)"
        />
        <KpiCard
          label="Avg Reward"
          value={live.reward.toFixed(3)}
          sub="↑12.3% vs last run"
          color="var(--accent-green)"
        />
        <KpiCard
          label="Overload Events"
          value={live.overload_count}
          sub="↓31% vs baseline"
          color="var(--accent-red)"
        />
        <KpiCard
          label="Policy Convergence"
          value={`${(live.policy_convergence ?? 94.2).toFixed(1)}%`}
          sub="PPO · 500k steps"
          color="var(--accent-gold)"
        />
      </div>

      <div className="grid-2">
        <FluidChartWrapper title="Cumulative Reward vs Episodes" height={320}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rewardCurves}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="ep" stroke="#7d8590" />
              <YAxis stroke="#7d8590" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="PPO" stroke="#00d4ff" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="A2C" stroke="#bf5af2" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="SAC" stroke="#ffd700" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </FluidChartWrapper>

        <FluidChartWrapper title="State Space Coverage" height={320}>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.15)" />
              <PolarAngleAxis dataKey="subject" stroke="#7d8590" />
              <Radar name="Early Training" dataKey="Early" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.25} />
              <Radar name="Converged" dataKey="Converged" stroke="#00ff88" fill="#00ff88" fillOpacity={0.2} />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </FluidChartWrapper>
      </div>

      <div className="card">
        <LiveBadge status={wsStatus} label="LIVE SESSION" />
        <div style={{ marginTop: 14 }} className="grid-4">
          <div><div className="muted">Trainee</div><div style={{ fontWeight: 700 }}>Trainee #007</div></div>
          <div>
            <div className="muted">Difficulty</div>
            <div className="mono">{live.difficulty.toFixed(1)}/10</div>
            <div className="progress"><span style={{ width: `${live.difficulty * 10}%` }} /></div>
          </div>
          <div>
            <div className="muted">Current Action</div>
            <div>{live.current_action.enemy_count_delta} Enemy | {live.current_action.complexity} | {live.current_action.hints}</div>
          </div>
          <div><div className="muted">Session Duration</div><div className="mono">{timer}</div></div>
        </div>
      </div>
    </>
  )
}
