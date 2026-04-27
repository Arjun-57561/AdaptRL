"use client"

import { LivePayload, ActionKey } from "@/lib/types"
import AnimatedNumber from "@/components/ui/AnimatedNumber"
import { RewardWeights } from "@/lib/pageHooks"

interface Props {
  live: LivePayload
  weights: RewardWeights
  setWeights: (w: RewardWeights) => void
  rewardPreview: number
  selectedAction: { enemy: string; complexity: string; hints: string }
  setSelectedAction: (a: { enemy: string; complexity: string; hints: string }) => void
}

const actionGroups: { key: ActionKey; label: string; options: string[] }[] = [
  { key: "enemy", label: "Enemy Count", options: ["-5", "0", "+5"] },
  { key: "complexity", label: "Complexity", options: ["LOW", "MED", "HIGH"] },
  { key: "hints", label: "Hints", options: ["NONE", "AUDIO", "VISUAL"] },
]

export default function MdpPage({ live, weights, setWeights, rewardPreview, selectedAction, setSelectedAction }: Props) {
  return (
    <>
      <h1 className="page-title">Markov Decision Process — Interactive Explorer</h1>

      <div className="card">
        <svg viewBox="0 0 900 240" style={{ width: "100%", height: "auto" }}>
          <defs>
            <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
              <path d="M0,0 L0,6 L9,3 z" fill="#00d4ff" />
            </marker>
          </defs>
          <rect x="40" y="70" width="160" height="70" rx="16" fill="#161b22" stroke="#00d4ff" />
          <text x="120" y="112" fill="#e6edf3" textAnchor="middle">STATE s_t</text>
          <rect x="340" y="70" width="220" height="70" rx="16" fill="#161b22" stroke="#00d4ff" />
          <text x="450" y="112" fill="#e6edf3" textAnchor="middle">ENVIRONMENT</text>
          <rect x="680" y="70" width="170" height="70" rx="16" fill="#161b22" stroke="#00d4ff" />
          <text x="765" y="112" fill="#e6edf3" textAnchor="middle">STATE s_t+1</text>
          <rect x="330" y="175" width="170" height="50" rx="16" fill="#161b22" stroke="#00ff88" />
          <text x="415" y="205" fill="#e6edf3" textAnchor="middle">RL AGENT</text>
          <line x1="200" y1="105" x2="340" y2="105" stroke="#00d4ff" strokeWidth="3" markerEnd="url(#arrow)" />
          <line x1="560" y1="105" x2="680" y2="105" stroke="#00d4ff" strokeWidth="3" markerEnd="url(#arrow)" />
          <line x1="450" y1="140" x2="450" y2="175" stroke="#00d4ff" strokeWidth="3" markerEnd="url(#arrow)" />
          <line x1="330" y1="200" x2="200" y2="140" stroke="#00ff88" strokeWidth="3" markerEnd="url(#arrow)" />
        </svg>
      </div>

      <div className="grid-3">
        <div className="card">
          <h3>Performance Metrics</h3>
          <div>Accuracy: {live.accuracy.toFixed(2)}</div>
          <div className="progress"><span style={{ width: `${live.accuracy * 100}%` }} /></div>
          <div>Reaction Time: {live.reaction_time.toFixed(2)}s</div>
        </div>
        <div className="card">
          <h3>Biometric Signals</h3>
          <div>Heart Rate: {Math.round(live.heart_rate)} BPM</div>
          <div>EEG Stress: {live.eeg_stress.toFixed(2)}</div>
        </div>
        <div className="card">
          <h3>Fatigue Indicators</h3>
          <div>Error Streak: {live.error_streak}</div>
          <div>Gaze Drift: {live.gaze_drift.toFixed(2)}</div>
        </div>
      </div>

      <div className="card">
        <h3>Action Space Grid</h3>
        <div className="grid-3">
          {actionGroups.map(group => (
            <div key={group.key}>
              <div className="muted" style={{ marginBottom: 10 }}>{group.label}</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {group.options.map(option => (
                  <button
                    key={option}
                    className="btn-action"
                    style={{
                      borderColor: selectedAction[group.key] === option ? "#00d4ff" : undefined,
                      color: selectedAction[group.key] === option ? "#00d4ff" : undefined,
                    }}
                    onClick={() => setSelectedAction({ ...selectedAction, [group.key]: option })}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 16 }}>
          Current Action: [{selectedAction.enemy}] × [{selectedAction.complexity}] × [{selectedAction.hints}]
        </div>
      </div>

      <div className="card">
        <h3>Reward Function</h3>
        <div className="mono">R = α×ΔAccuracy − β×StressPenalty + γ×EngagementBonus − δ×OverloadFlag</div>

        <div className="grid-2" style={{ marginTop: 16 }}>
          {(Object.entries(weights) as [keyof RewardWeights, number][]).map(([key, value]) => (
            <label key={key}>
              <div>{key}: {value.toFixed(2)}</div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={value}
                onChange={(e) => setWeights({ ...weights, [key]: +e.target.value })}
                style={{ width: "100%" }}
              />
            </label>
          ))}
        </div>

        <div style={{ marginTop: 16, fontWeight: 800 }}>
          Reward Estimate: <span className="mono"><AnimatedNumber value={rewardPreview} decimals={4} /></span>
        </div>
      </div>
    </>
  )
}
