"use client"

import FluidChartWrapper from "@/components/ui/FluidChartWrapper"
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Legend
} from "recharts"

const rewardCurves = Array.from({ length: 12 }, (_, i) => ({
  ep: i * 100,
  PPO: +(0.1 + i * 0.065 + (i > 6 ? 0.08 : 0)).toFixed(2),
  A2C: +(0.08 + i * 0.05 + (i % 3 === 0 ? 0.02 : -0.01)).toFixed(2),
  SAC: +(0.12 + i * 0.058 + (i < 4 ? 0.05 : 0)).toFixed(2),
}))

const compareBars = [
  { name: "Avg Reward", PPO: 0.847, A2C: 0.721, SAC: 0.809 },
  { name: "Stability", PPO: 0.92, A2C: 0.68, SAC: 0.86 },
  { name: "Sample Eff.", PPO: 0.74, A2C: 0.58, SAC: 0.89 },
]

export default function ComparePage() {
  return (
    <>
      <h1 className="page-title">Algorithm Benchmarking — PPO vs A2C vs SAC</h1>

      <div className="grid-4">
        <div className="card"><div className="muted">Final Reward</div><div className="kpi-value mono">PPO 0.847</div></div>
        <div className="card"><div className="muted">Convergence Step</div><div className="kpi-value mono">A2C 380k</div></div>
        <div className="card"><div className="muted">Training Stability</div><div className="kpi-value mono">PPO High</div></div>
        <div className="card"><div className="muted">Overload Events</div><div className="kpi-value mono">PPO 23</div></div>
      </div>

      <div className="grid-2">
        <FluidChartWrapper title="Algorithm Metrics Comparison" height={320}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={compareBars}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="name" stroke="#7d8590" />
              <YAxis stroke="#7d8590" />
              <Tooltip />
              <Legend />
              <Bar dataKey="PPO" fill="#00d4ff" />
              <Bar dataKey="A2C" fill="#bf5af2" />
              <Bar dataKey="SAC" fill="#ffd700" />
            </BarChart>
          </ResponsiveContainer>
        </FluidChartWrapper>

        <FluidChartWrapper title="Cumulative Reward Curves" height={320}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rewardCurves}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="ep" stroke="#7d8590" />
              <YAxis stroke="#7d8590" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="PPO" stroke="#00d4ff" dot={false} />
              <Line type="monotone" dataKey="A2C" stroke="#bf5af2" dot={false} />
              <Line type="monotone" dataKey="SAC" stroke="#ffd700" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </FluidChartWrapper>
      </div>

      <div className="card">
        <table className="table">
          <thead><tr><th>Feature</th><th>PPO</th><th>A2C</th><th>SAC</th></tr></thead>
          <tbody>
            <tr><td>Discrete Actions</td><td>Best</td><td>OK</td><td>Continuous-leaning</td></tr>
            <tr><td>Stability</td><td>High</td><td>Medium</td><td>High</td></tr>
            <tr><td>Sample Efficiency</td><td>Medium</td><td>Low</td><td>High</td></tr>
            <tr><td>Unity ML-Agents Fit</td><td>Best</td><td>Good</td><td>OK</td></tr>
            <tr><td>Our Choice</td><td>YES</td><td>—</td><td>—</td></tr>
          </tbody>
        </table>
      </div>
    </>
  )
}
