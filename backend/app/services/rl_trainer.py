import json
from pathlib import Path
import numpy as np
from stable_baselines3 import PPO, A2C, SAC
from stable_baselines3.common.callbacks import BaseCallback
from stable_baselines3.common.evaluation import evaluate_policy
from gymnasium.spaces import Box

from .vr_env import VRTrainingEnv
from .state_store import store

BASE_DIR = Path(__file__).resolve().parent.parent.parent  # → backend/
MODEL_DIR = BASE_DIR / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

BENCH_FILE = BASE_DIR / "algo_benchmark.json"

# ─── Model cache ────────────────────────────────────────────
_ppo_model = None
_a2c_model = None
_sac_model = None


def _load_cached():
    global _ppo_model, _a2c_model, _sac_model
    ppo_path = MODEL_DIR / "ppo_vr_training.zip"
    a2c_path = MODEL_DIR / "a2c_vr_training.zip"
    sac_path = MODEL_DIR / "sac_vr_training.zip"
    if ppo_path.exists() and _ppo_model is None:
        _ppo_model = PPO.load(str(ppo_path))
    if a2c_path.exists() and _a2c_model is None:
        _a2c_model = A2C.load(str(a2c_path))
    if sac_path.exists() and _sac_model is None:
        _sac_model = SAC.load(str(sac_path))


# ─── Continuous wrapper for SAC ─────────────────────────────
class ContinuousVREnv(VRTrainingEnv):
    """Thin wrapper — maps continuous action [-1,1]^9 → argmax → discrete."""
    def __init__(self):
        super().__init__()
        self.action_space = Box(
            low=-1.0, high=1.0, shape=(9,), dtype=np.float32
        )
    
    def step(self, action):
        discrete_action = int(np.argmax(action))
        return super().step(discrete_action)


# ─── Callback ───────────────────────────────────────────────
class LiveTrainingCallback(BaseCallback):
    def __init__(self):
        super().__init__(verbose=0)

    def _on_step(self) -> bool:
        store.episode += 1
        store.reward = float(self.locals.get("rewards", [store.reward])[0])

        # Fatigue FIRST, then log
        store.fatigue_score = (
            store.eeg_stress * 0.5
            + store.gaze_drift * 0.3
            + min(store.error_streak / 3.0, 1.0) * 0.2
        )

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
        if len(store.logs) > 50:
            store.logs.pop(0)

        return True


# ─── Training functions ─────────────────────────────────────
def train_ppo(total_timesteps: int = 10000):
    global _ppo_model
    env = VRTrainingEnv()
    model = PPO(
        "MlpPolicy", env, verbose=0, learning_rate=3e-4,
        n_steps=2048, batch_size=64, n_epochs=10,
        gamma=0.99, gae_lambda=0.95, clip_range=0.2
    )
    model.learn(total_timesteps=total_timesteps, callback=LiveTrainingCallback())
    model.save(str(MODEL_DIR / "ppo_vr_training"))
    _ppo_model = model
    env.close()


def train_a2c(total_timesteps: int = 10000):
    global _a2c_model
    env = VRTrainingEnv()
    model = A2C(
        "MlpPolicy", env, verbose=0, learning_rate=7e-4,
        gamma=0.99, gae_lambda=0.95
    )
    model.learn(total_timesteps=total_timesteps, callback=LiveTrainingCallback())
    model.save(str(MODEL_DIR / "a2c_vr_training"))
    _a2c_model = model
    env.close()


def train_sac(total_timesteps: int = 10000):
    """
    SAC requires a continuous action space.
    We wrap the discrete VRTrainingEnv with a continuous wrapper.
    """
    global _sac_model
    env = ContinuousVREnv()
    model = SAC(
        "MlpPolicy", env, verbose=0, learning_rate=3e-4,
        buffer_size=10000, batch_size=256,
        gamma=0.99, tau=0.005, ent_coef="auto"
    )
    model.learn(total_timesteps=total_timesteps, callback=LiveTrainingCallback())
    model.save(str(MODEL_DIR / "sac_vr_training"))
    _sac_model = model
    env.close()


# ─── Benchmark ──────────────────────────────────────────────
def benchmark_algorithms(timesteps_per_algo: int = 5000) -> dict:
    # Return cached results if file exists
    if BENCH_FILE.exists():
        with open(BENCH_FILE) as f:
            return json.load(f)

    results = {}
    
    # PPO
    env = VRTrainingEnv()
    model = PPO("MlpPolicy", env, verbose=0, learning_rate=3e-4, n_steps=2048)
    model.learn(total_timesteps=timesteps_per_algo)
    mean_r, std_r = evaluate_policy(model, env, n_eval_episodes=10)
    results["PPO"] = {
        "mean_reward": round(float(mean_r), 4),
        "std_reward": round(float(std_r), 4),
        "timesteps": timesteps_per_algo,
    }
    env.close()

    # A2C
    env = VRTrainingEnv()
    model = A2C("MlpPolicy", env, verbose=0, learning_rate=7e-4)
    model.learn(total_timesteps=timesteps_per_algo)
    mean_r, std_r = evaluate_policy(model, env, n_eval_episodes=10)
    results["A2C"] = {
        "mean_reward": round(float(mean_r), 4),
        "std_reward": round(float(std_r), 4),
        "timesteps": timesteps_per_algo,
    }
    env.close()

    # SAC
    env = ContinuousVREnv()
    model = SAC("MlpPolicy", env, verbose=0, learning_rate=3e-4,
                buffer_size=10000, batch_size=256)
    model.learn(total_timesteps=timesteps_per_algo)
    mean_r, std_r = evaluate_policy(model, env, n_eval_episodes=10)
    results["SAC"] = {
        "mean_reward": round(float(mean_r), 4),
        "std_reward": round(float(std_r), 4),
        "timesteps": timesteps_per_algo,
    }
    env.close()

    # Cache to disk
    with open(BENCH_FILE, "w") as f:
        json.dump(results, f, indent=2)

    return results
