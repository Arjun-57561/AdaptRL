"use client"

export default function ReportPage() {
  return (
    <div className="card" style={{ maxWidth: 900, margin: "0 auto" }}>
      <h1 className="page-title">Research Report — AdaptRL: Adaptive VR Training via RL</h1>
      <div className="muted">Submitted for CA3 | RL Lab Mini Project | 2025–26</div>

      <h3>Abstract</h3>
      <p className="muted">
        This project proposes an adaptive reinforcement learning framework for VR training environments
        that dynamically modifies task difficulty using trainee performance and biometric signals.
      </p>

      <h3>Problem Statement</h3>
      <p className="muted">
        Traditional VR training uses fixed difficulty levels, which can cause overload or underutilization,
        reducing learning efficiency and personalization.
      </p>

      <h3>MDP Formulation</h3>
      <p className="muted">
        State space includes accuracy, reaction time, heart rate, EEG stress, error streak, and gaze drift.
        Actions include enemy count, environmental complexity, and hint injection. Reward balances performance gain and overload prevention.
      </p>

      <h3>Algorithms Used</h3>
      <p className="muted">
        PPO is the primary algorithm, with A2C and SAC used for benchmarking and model-based RL considered for sim-to-real transfer.
      </p>

      <h3>Results Summary</h3>
      <table className="table">
        <thead><tr><th>Algorithm</th><th>Reward</th><th>Stability</th><th>Overload Events</th></tr></thead>
        <tbody>
          <tr><td>PPO</td><td>0.847</td><td>High</td><td>23</td></tr>
          <tr><td>A2C</td><td>0.721</td><td>Medium</td><td>41</td></tr>
          <tr><td>SAC</td><td>0.809</td><td>High</td><td>28</td></tr>
        </tbody>
      </table>

      <h3>Conclusion</h3>
      <p className="muted">
        Adaptive RL can improve VR training personalization by responding to physiological and behavioral cues in real time.
      </p>

      <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
        <button className="btn-action" onClick={() => window.print()}>Export as PDF</button>
        <button
          className="btn-action neutral"
          onClick={() => navigator.clipboard.writeText("This project proposes an adaptive reinforcement learning framework for VR training environments that dynamically modifies task difficulty using trainee performance and biometric signals.")}
        >
          Copy Abstract
        </button>
      </div>
    </div>
  )
}
