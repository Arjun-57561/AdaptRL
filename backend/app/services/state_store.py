from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any

MAX_EPISODES = 10_000  # for policy convergence calculation


@dataclass
class StateStore:
    training_running: bool = True
    episode: int = 1247
    reward: float = 0.847
    difficulty: float = 6.5
    heart_rate: float = 74.0
    eeg_stress: float = 0.42
    fatigue_score: float = 0.28
    accuracy: float = 0.82
    reaction_time: float = 0.34
    error_streak: int = 2
    gaze_drift: float = 0.18
    current_action: dict[str, str] = field(
        default_factory=lambda: {
            "enemy_count_delta": "+5",
            "complexity": "HIGH",
            "hints": "NONE",
        }
    )
    logs: list[str] = field(default_factory=list)
    overload_count: int = 12
    hr_history: list[float] = field(default_factory=list)
    eeg_history: list[float] = field(default_factory=list)
    fatigue_history: list[float] = field(default_factory=list)

    def snapshot(self) -> dict[str, Any]:
        return {
            "episode": self.episode,
            "reward": round(self.reward, 3),
            "difficulty": round(self.difficulty, 2),
            "heart_rate": round(self.heart_rate, 1),
            "eeg_stress": round(self.eeg_stress, 2),
            "fatigue_score": round(self.fatigue_score, 2),
            "accuracy": round(self.accuracy, 2),
            "reaction_time": round(self.reaction_time, 2),
            "error_streak": self.error_streak,
            "gaze_drift": round(self.gaze_drift, 2),
            "current_action": self.current_action,
            "training_running": self.training_running,
            "overload_count": self.overload_count,
            "policy_convergence": min(100.0, (self.episode / MAX_EPISODES) * 100),
            "last_tick": datetime.now(timezone.utc).isoformat(),
        }


store = StateStore()
