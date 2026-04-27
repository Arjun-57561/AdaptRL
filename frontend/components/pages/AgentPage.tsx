"use client"

import { useEffect, useRef } from "react"
import { SeriesPoint } from "@/lib/types"
import { startTraining, pauseTraining, resetTraining, startPPOTraining, startA2CTraining, startSACTraining } from "@/lib/api"
import { Chart, registerables } from "chart.js"

Chart.register(...registerables)

interface Props {
  series: SeriesPoint[]
  logs: string[]
}

export default function AgentPage({ series, logs }: Props) {
  const chartRef = useRef<HTMLCanvasElement>(null)
  const chartInstance = useRef<Chart | null>(null)

  // Init chart once on mount
  useEffect(() => {
    if (!chartRef.current) return

    const ctx = chartRef.current.getContext("2d")
    if (!ctx) return

    chartInstance.current = new Chart(ctx, {
      type: "line",
      data: {
        labels: [],
        datasets: [
          {
            label: "Reward",
            data: [],
            borderColor: "#00d4ff",
            backgroundColor: "rgba(0, 212, 255, 0.1)",
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: { color: "#7d8590" },
            grid: { color: "rgba(255,255,255,0.06)" },
          },
          y: {
            min: -1,
            max: 1,
            ticks: { color: "#7d8590" },
            grid: { color: "rgba(255,255,255,0.06)" },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "rgba(10, 15, 20, 0.95)",
            titleColor: "#00d4ff",
            bodyColor: "#fff",
          },
        },
        animation: false,
      },
    })

    return () => {
      chartInstance.current?.destroy()
    }
  }, [])

  // Update data in-place on every new tick (NO destroy)
  useEffect(() => {
    const chart = chartInstance.current
    if (!chart) return
    chart.data.labels = series.map((s) => s.step)
    chart.data.datasets[0].data = series.map((s) => s.reward)
    chart.update("none") // "none" = skip animation, instant update
  }, [series])

  const handleStartPPO = async () => {
    try {
      const data = await startPPOTraining(10000)
      console.log("PPO Training started:", data)
    } catch (err) {
      console.error("Failed to start PPO training:", err)
    }
  }

  const handleStartA2C = async () => {
    try {
      const data = await startA2CTraining(10000)
      console.log("A2C Training started:", data)
    } catch (err) {
      console.error("Failed to start A2C training:", err)
    }
  }

  const handleStartSAC = async () => {
    try {
      const data = await startSACTraining(10000)
      console.log("SAC Training started:", data)
    } catch (err) {
      console.error("Failed to start SAC training:", err)
    }
  }

  return (
    <div className="grid-2">
      <div className="card">
        <h2>Policy Training Console</h2>
        <div style={{ height: 280, position: "relative" }}>
          <canvas ref={chartRef}></canvas>
        </div>

        <table className="table">
          <tbody>
            <tr><td>Algorithms</td><td>PPO, A2C, SAC</td></tr>
            <tr><td>Learning Rate</td><td>3e-4</td></tr>
            <tr><td>Batch Size</td><td>64</td></tr>
            <tr><td>N Steps</td><td>2048</td></tr>
            <tr><td>Clip Epsilon</td><td>0.2</td></tr>
            <tr><td>Gamma</td><td>0.99</td></tr>
            <tr><td>GAE Lambda</td><td>0.95</td></tr>
            <tr><td>N Epochs</td><td>10</td></tr>
            <tr><td>Observation Space</td><td>7D</td></tr>
            <tr><td>Action Space</td><td>9 Discrete</td></tr>
          </tbody>
        </table>

        <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
          <button className="btn-action" onClick={handleStartPPO}>Train PPO</button>
          <button className="btn-action" onClick={handleStartA2C}>Train A2C</button>
          <button className="btn-action" onClick={handleStartSAC}>Train SAC</button>
          <button className="btn-action" onClick={() => startTraining()}>Start Sim</button>
          <button className="btn-action neutral" onClick={() => pauseTraining()}>Pause</button>
          <button className="btn-action danger" onClick={() => resetTraining()}>Reset</button>
        </div>
      </div>

      <div className="card">
        <h2>Agent Decision Log</h2>
        <div
          className="mono"
          style={{
            background: "#0a0f14",
            color: "#00ff88",
            padding: 12,
            borderRadius: 12,
            height: 520,
            overflow: "auto",
            fontSize: 13,
          }}
        >
          {logs.map((log, i) => (
            <div key={i} style={{ marginBottom: 8 }}>
              {log}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
