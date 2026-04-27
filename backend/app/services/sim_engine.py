"""
Simulation engine integrated with RL model inference.
When training is active, the RL model drives actions.
If no model is available, falls back to rule-based simulation.
"""
import math
import random
from pathlib import Path
from stable_baselines3 import PPO
import numpy as np

from .state_store import store
from .vr_env import VRTrainingEnv

# Always resolves relative to THIS file, not the CWD
BASE_DIR = Path(__file__).resolve().parent.parent.parent  # → backend/
MODEL_DIR = BASE_DIR / "models"

_ppo_model = None  # cached after first successful load
_model_load_attempted = False
_env = None


def clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def _get_model():
    """Load the trained PPO model if available (cached)."""
    global _ppo_model, _model_load_attempted, _env
    if _model_load_attempted:
        return _ppo_model  # return cached result (None if file missing)
    
    _model_load_attempted = True
    model_path = MODEL_DIR / "ppo_vr_training.zip"
    if model_path.exists():
        _env = VRTrainingEnv(max_steps=200)
        _ppo_model = PPO.load(str(model_path), env=_env)
    return _ppo_model


def tick_with_model():
    """Use RL model for predictions."""
    global _env, _ppo_model
    
    # Build observation from current state
    obs = np.array(
        [
            store.accuracy,
            store.reaction_time,
            (store.heart_rate - 40) / 140,  # normalize to 0-1
            store.eeg_stress,
            store.error_streak / 10,
            store.gaze_drift,
            min(1.0, store.episode / 200),  # episode progress
        ],
        dtype=np.float32,
    )

    # Predict action
    action, _ = _ppo_model.predict(obs, deterministic=False)
    action_int = int(action)

    # Step environment
    next_obs, reward, terminated, truncated, info = _env.step(action_int)

    # Update store
    store.episode += 1
    store.accuracy = float(next_obs[0])
    store.reaction_time = float(next_obs[1])
    store.heart_rate = float(next_obs[2]) * 140 + 40  # denormalize
    store.eeg_stress = float(next_obs[3])
    store.error_streak = int(next_obs[4] * 10)
    store.gaze_drift = float(next_obs[5])
    store.reward = float(reward)

    # Update action
    action_map = VRTrainingEnv.ACTION_MAP[action_int]
    store.current_action = {
        "enemy_count_delta": str(action_map["enemy_delta"]),
        "complexity": action_map["complexity"],
        "hints": "NONE",
    }

    # Update difficulty
    enemy_delta = action_map["enemy_delta"]
    if enemy_delta > 0:
        store.difficulty = min(10, store.difficulty + 0.2)
    elif enemy_delta < 0:
        store.difficulty = max(0, store.difficulty - 0.2)

    # Track overload
    if store.heart_rate > 95 or store.eeg_stress > 0.75:
        store.overload_count += 1

    # Update biometric history
    store.hr_history.append(round(store.heart_rate, 1))
    store.eeg_history.append(round(store.eeg_stress, 2))
    store.fatigue_history.append(round(store.fatigue_score, 2))
    store.hr_history = store.hr_history[-60:]
    store.eeg_history = store.eeg_history[-60:]
    store.fatigue_history = store.fatigue_history[-60:]

    # Calculate fatigue
    store.fatigue_score = (
        store.eeg_stress * 0.5 + store.gaze_drift * 0.3 + store.error_streak / 10
    )

    # Log
    log = (
        f"[EP:{store.episode}] "
        f"S=[{store.accuracy:.2f},{store.reaction_time:.2f},"
        f"{int(store.heart_rate)}bpm,{store.eeg_stress:.2f}] "
        f"A=[{store.current_action['enemy_count_delta']},"
        f"{store.current_action['complexity']},"
        f"{store.current_action['hints']}] "
        f"R={store.reward:+.2f}"
    )
    store.logs.append(log)
    store.logs = store.logs[-50:]

    # Reset if terminated
    if terminated or truncated:
        obs, _ = _env.reset()


def tick_fallback():
    """Fallback simulation when no model is available."""
    t = store.episode / 25.0

    store.episode += 1
    store.heart_rate = clamp(78 + 10 * math.sin(t) + random.uniform(-4, 4), 68, 110)
    store.eeg_stress = clamp(0.42 + 0.18 * math.sin(t / 2) + random.uniform(-0.06, 0.06), 0.15, 0.95)
    store.accuracy = clamp(0.82 + 0.08 * math.sin(t / 3) + random.uniform(-0.03, 0.03), 0.60, 0.98)
    store.reaction_time = clamp(0.34 + 0.06 * math.cos(t / 2.5) + random.uniform(-0.02, 0.02), 0.20, 0.60)
    store.gaze_drift = clamp(0.18 + random.uniform(-0.04, 0.05), 0.05, 0.5)
    store.error_streak = random.choice([0, 1, 2, 2, 3])
    store.fatigue_score = clamp((store.eeg_stress * 0.5) + (store.gaze_drift * 0.3) + (store.error_streak / 10), 0, 1)

    # Simple rule-based action
    if store.accuracy > 0.85 and store.eeg_stress < 0.45:
        store.current_action = {"enemy_count_delta": "+5", "complexity": "HIGH", "hints": "NONE"}
        store.difficulty = min(10, store.difficulty + 0.2)
    elif store.eeg_stress > 0.65:
        store.current_action = {"enemy_count_delta": "-5", "complexity": "LOW", "hints": "AUDIO"}
        store.difficulty = max(0, store.difficulty - 0.2)
    else:
        store.current_action = {"enemy_count_delta": "0", "complexity": "MED", "hints": "VISUAL"}

    # Track overload events
    if store.heart_rate > 95 or store.eeg_stress > 0.75:
        store.overload_count += 1

    # Append to biometric history buffers (keep last 60)
    store.hr_history.append(round(store.heart_rate, 1))
    store.eeg_history.append(round(store.eeg_stress, 2))
    store.fatigue_history.append(round(store.fatigue_score, 2))
    store.hr_history = store.hr_history[-60:]
    store.eeg_history = store.eeg_history[-60:]
    store.fatigue_history = store.fatigue_history[-60:]

    # Calculate reward
    accuracy_gain = max(0.0, store.accuracy - 0.75)
    stress_penalty = store.eeg_stress
    engagement_bonus = 0.25 if store.difficulty >= 5 else 0.1
    overload_flag = 1 if (store.heart_rate > 95 or store.eeg_stress > 0.75) else 0
    reward_val = 0.5 * accuracy_gain - 0.3 * stress_penalty + 0.2 * engagement_bonus - 0.4 * overload_flag
    store.reward = clamp(0.78 + reward_val + random.uniform(-0.04, 0.04), -1, 1)

    log = (
        f"[EP:{store.episode}] "
        f"S=[{store.accuracy:.2f},{store.reaction_time:.2f},{int(store.heart_rate)}bpm,{store.eeg_stress:.2f}] "
        f"A=[{store.current_action['enemy_count_delta']},{store.current_action['complexity']},{store.current_action['hints']}] "
        f"R={store.reward:+.2f}"
    )
    store.logs.append(log)
    store.logs = store.logs[-50:]


def tick():
    """
    Advance simulation by one step.
    If RL model is loaded and training is running, use model predictions.
    Otherwise, use fallback simulation.
    """
    if not store.training_running:
        return store.snapshot()

    # Try to load model (fast: no disk I/O after first call)
    model = _get_model()
    if model is not None and _env is not None:
        tick_with_model()
    else:
        tick_fallback()

    return store.snapshot()
