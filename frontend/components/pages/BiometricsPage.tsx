"use client"

import { useEffect, useRef } from "react"
import { motion } from "framer-motion"
import LiveBadge from "@/components/ui/LiveBadge"
import { LivePayload, SeriesPoint } from "@/lib/types"
import { WsStatus } from "@/lib/websocket"
import { Chart, registerables } from "chart.js"

Chart.register(...registerables)

interface Props {
  live: LivePayload
  series: SeriesPoint[]
  wsStatus: WsStatus
}

export default function BiometricsPage({ live, series, wsStatus }: Props) {
  const chartRef = useRef<HTMLCanvasElement>(null)
  const chartInstance = useRef<Chart | null>(null)

  const hrGaugeRef = useRef<HTMLCanvasElement>(null)
  const eegGaugeRef = useRef<HTMLCanvasElement>(null)
  const fatigueGaugeRef = useRef<HTMLCanvasElement>(null)

  const hrGaugeInstance = useRef<Chart | null>(null)
  const eegGaugeInstance = useRef<Chart | null>(null)
  const fatigueGaugeInstance = useRef<Chart | null>(null)

  const stressLabel =
    live.eeg_stress > 0.7 ? "High Stress" :
    live.eeg_stress > 0.45 ? "Moderate Stress" :
    live.eeg_stress > 0.25 ? "Low Stress" : "Calm"

  const stressColor =
    live.eeg_stress > 0.7 ? "#ff4757" :
    live.eeg_stress > 0.45 ? "#ffa502" :
    live.eeg_stress > 0.25 ? "#00ff88" : "#00d4ff"

  // Line chart: init once on mount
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
            label: "Heart Rate (norm)",
            data: [],
            borderColor: "#ff4757",
            backgroundColor: "rgba(255, 71, 87, 0.1)",
            borderWidth: 2,
            tension: 0.4,
            pointRadius: 0,
          },
          {
            label: "EEG Stress",
            data: [],
            borderColor: "#bf5af2",
            backgroundColor: "rgba(191, 90, 242, 0.1)",
            borderWidth: 2,
            tension: 0.4,
            pointRadius: 0,
          },
          {
            label: "Accuracy",
            data: [],
            borderColor: "#00d4ff",
            backgroundColor: "rgba(0, 212, 255, 0.1)",
            borderWidth: 2,
            tension: 0.4,
            pointRadius: 0,
          },
          {
            label: "Reaction Time",
            data: [],
            borderColor: "#ffd700",
            backgroundColor: "rgba(255, 215, 0, 0.1)",
            borderWidth: 2,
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
            min: 0,
            max: 1,
            ticks: { color: "#7d8590" },
            grid: { color: "rgba(255,255,255,0.06)" },
          },
        },
        plugins: {
          legend: {
            display: true,
            labels: { color: "#fff" },
          },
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
    chart.data.datasets[0].data = series.map((s) => s.hr)
    chart.data.datasets[1].data = series.map((s) => s.eeg)
    chart.data.datasets[2].data = series.map((s) => s.acc)
    chart.data.datasets[3].data = series.map((s) => s.rt)
    chart.update("none") // "none" = skip animation, instant update
  }, [series])

  // HR Gauge: init once
  useEffect(() => {
    if (!hrGaugeRef.current) return
    const ctx = hrGaugeRef.current.getContext("2d")
    if (!ctx) return

    hrGaugeInstance.current = new Chart(ctx, {
      type: "doughnut",
      data: {
        datasets: [
          {
            data: [0, 100],
            backgroundColor: ["#00ff88", "rgba(255,255,255,0.1)"],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "75%",
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false },
        },
        animation: false,
      },
    })

    return () => {
      hrGaugeInstance.current?.destroy()
    }
  }, [])

  // HR Gauge: update data
  useEffect(() => {
    const chart = hrGaugeInstance.current
    if (!chart) return
    const hrNorm = Math.min((live.heart_rate / 110) * 100, 100)
    const hrColor = live.heart_rate > 100 ? "#ff4757" : live.heart_rate > 80 ? "#ffd700" : "#00ff88"
    chart.data.datasets[0].data = [hrNorm, 100 - hrNorm]
    ;(chart.data.datasets[0] as any).backgroundColor[0] = hrColor
    chart.update("none")
  }, [live.heart_rate])

  // EEG Gauge: init once
  useEffect(() => {
    if (!eegGaugeRef.current) return
    const ctx = eegGaugeRef.current.getContext("2d")
    if (!ctx) return

    eegGaugeInstance.current = new Chart(ctx, {
      type: "doughnut",
      data: {
        datasets: [
          {
            data: [0, 100],
            backgroundColor: ["#00ff88", "rgba(255,255,255,0.1)"],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "75%",
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false },
        },
        animation: false,
      },
    })

    return () => {
      eegGaugeInstance.current?.destroy()
    }
  }, [])

  // EEG Gauge: update data
  useEffect(() => {
    const chart = eegGaugeInstance.current
    if (!chart) return
    const eegPercent = live.eeg_stress * 100
    const eegColor = live.eeg_stress > 0.7 ? "#ff4757" : live.eeg_stress > 0.45 ? "#ffd700" : "#00ff88"
    chart.data.datasets[0].data = [eegPercent, 100 - eegPercent]
    ;(chart.data.datasets[0] as any).backgroundColor[0] = eegColor
    chart.update("none")
  }, [live.eeg_stress])

  // Fatigue Gauge: init once
  useEffect(() => {
    if (!fatigueGaugeRef.current) return
    const ctx = fatigueGaugeRef.current.getContext("2d")
    if (!ctx) return

    fatigueGaugeInstance.current = new Chart(ctx, {
      type: "doughnut",
      data: {
        datasets: [
          {
            data: [0, 100],
            backgroundColor: ["#00ff88", "rgba(255,255,255,0.1)"],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "75%",
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false },
        },
        animation: false,
      },
    })

    return () => {
      fatigueGaugeInstance.current?.destroy()
    }
  }, [])

  // Fatigue Gauge: update data
  useEffect(() => {
    const chart = fatigueGaugeInstance.current
    if (!chart) return
    const fatiguePercent = live.fatigue_score * 100
    chart.data.datasets[0].data = [fatiguePercent, 100 - fatiguePercent]
    chart.update("none")
  }, [live.fatigue_score])

  return (
    <>
      <LiveBadge status={wsStatus} label="LIVE BIOMETRIC FEED" />

      <div className="grid-3">
        <div className="card">
          <div className="muted">Heart Rate</div>
          <div style={{ height: 120, position: "relative", margin: "16px 0" }}>
            <canvas ref={hrGaugeRef}></canvas>
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                fontSize: 24,
                fontWeight: 700,
                color: "#fff",
              }}
            >
              {Math.round(live.heart_rate)}
            </div>
          </div>
          <div className="kpi-value mono" style={{ fontSize: 14 }}>BPM</div>
        </div>

        <div className="card">
          <div className="muted">EEG Stress Index</div>
          <div style={{ height: 120, position: "relative", margin: "16px 0" }}>
            <canvas ref={eegGaugeRef}></canvas>
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                fontSize: 24,
                fontWeight: 700,
                color: "#fff",
              }}
            >
              {live.eeg_stress.toFixed(2)}
            </div>
          </div>
          <motion.div
            animate={{ color: stressColor }}
            transition={{ duration: 0.6 }}
            style={{ fontSize: 14 }}
          >
            {stressLabel}
          </motion.div>
        </div>

        <div className="card">
          <div className="muted">Fatigue Score</div>
          <div style={{ height: 120, position: "relative", margin: "16px 0" }}>
            <canvas ref={fatigueGaugeRef}></canvas>
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                fontSize: 24,
                fontWeight: 700,
                color: "#fff",
              }}
            >
              {live.fatigue_score.toFixed(2)}
            </div>
          </div>
          <div style={{ fontSize: 13 }}>
            Error Streak: {live.error_streak} | Gaze Drift: {live.gaze_drift.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Live Multivariate Signal Trends</h2>
        <div style={{ height: 320, position: "relative" }}>
          <canvas ref={chartRef}></canvas>
        </div>
      </div>

      <div className="card">
        <h2>Stress Event Log</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Event</th>
              <th>HR</th>
              <th>EEG</th>
              <th>Action Taken</th>
              <th>Outcome</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>14:01:12</td>
              <td>Stress Spike</td>
              <td>98</td>
              <td>0.71</td>
              <td>Hints Audio</td>
              <td>Recovered</td>
            </tr>
            <tr>
              <td>14:03:20</td>
              <td>Overload Risk</td>
              <td>102</td>
              <td>0.78</td>
              <td>Complexity Low</td>
              <td>Stabilized</td>
            </tr>
            <tr>
              <td>14:05:42</td>
              <td>Performance Peak</td>
              <td>82</td>
              <td>0.39</td>
              <td>Enemy +5</td>
              <td>Reward Up</td>
            </tr>
            <tr>
              <td>14:06:58</td>
              <td>Fatigue Build</td>
              <td>89</td>
              <td>0.58</td>
              <td>Hints Visual</td>
              <td>Maintained</td>
            </tr>
            <tr>
              <td>14:09:11</td>
              <td>Recovery</td>
              <td>76</td>
              <td>0.33</td>
              <td>Complexity Med</td>
              <td>Optimal</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  )
}
