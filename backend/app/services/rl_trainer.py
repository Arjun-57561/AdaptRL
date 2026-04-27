import json
import os
from pathlib import Path
from typing import Literal

import numpy as np
from stable_baselines3 import PPO, A2C
from stable_baselines3.common.callbacks import BaseCallback
from stable_baselines3.common.vec_env import DummyVecEnv

from .vr_env import VRTrainingEnv
from .state_store import store

BASE_DIR = Path(__file__).resolve().parent.parent.parent  # → backend/


class LiveTrainingCallback(BaseCallback):
    """
    Callback that updates the global state_store with live training metrics.
    """

    def __init__(self, verbose=0):
        super().__init__(verbose)
        self.episode_rewards = []
        self.episode_lengths = []

    def _on_step(self) -> bool:
        # Update store with current observation
        if len(self.locals.get("infos", [])) > 0:
            info = self.locals["infos"][0]
            obs = self.locals["new_obs"][0]

            store.episode = info.get("step", store.episode)
            store.accuracy = float(obs[0])
            store.reaction_time = float(obs[1])
            store.heart_rate = float(obs[2]) * 140 + 40  # denormalize to 40-180 BPM
            store.eeg_stress = float(obs[3])
            store.error_streak = int(obs[4] * 10)
            store.gaze_drift = float(obs[5])

            # Update reward
            reward = self.locals.get("rewards", [0])[0]
            store.reward = float(reward)

            # Update difficulty based on action
            action = self.locals.get("actions", [0])[0]
            action_map = VRTrainingEnv.ACTION_MAP[action]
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

            # Track overload events
            if store.heart_rate > 95 or store.eeg_stress > 0.75:
                store.overload_count += 1

            # Calculate fatigue FIRST
            store.fatigue_score = (
                store.eeg_stress * 0.5
                + store.gaze_drift * 0.3
                + min(store.error_streak / 3.0, 1.0) * 0.2
            )

            # Update biometric history
            store.hr_history.append(round(store.heart_rate, 1))
            store.eeg_history.append(round(store.eeg_stress, 2))
            store.fatigue_history.append(round(store.fatigue_score, 2))
            store.hr_history = store.hr_history[-60:]
            store.eeg_history = store.eeg_history[-60:]
            store.fatigue_history = store.fatigue_history[-60:]

            # THEN write the log line (now includes correct fatigue)
            log = (
                f"[EP:{store.episode}] "
                f"S=[{store.accuracy:.2f},{store.reaction_time:.2f},"
                f"{store.heart_rate:.0f}bpm,{store.eeg_stress:.2f}] "
                f"A=[{store.current_action['enemy_count_delta']},"
                f"{store.current_action['complexity']},"
                f"{store.current_action['hints']}] "
                f"R={store.reward:+.2f}"
            )
            store.logs.append(log)
            if len(store.logs) > 50:
                store.logs.pop(0)

        return True


def train_ppo(total_timesteps: int = 10000):
    """
    Train a PPO agent on the VR environment.
    """
    env = DummyVecEnv([lambda: VRTrainingEnv(max_steps=200)])
    model = PPO(
        "MlpPolicy",
        env,
        verbose=0,
        learning_rate=3e-4,
        n_steps=2048,
        batch_size=64,
        n_epochs=10,
        gamma=0.99,
        gae_lambda=0.95,
        clip_range=0.2,
    )

    callback = LiveTrainingCallback()
    store.training_running = True
    store.episode = 0
    store.overload_count = 0

    model.learn(total_timesteps=total_timesteps, callback=callback, progress_bar=False)

    # Save model
    model_dir = BASE_DIR / "models"
    model_dir.mkdir(parents=True, exist_ok=True)
    model.save(model_dir / "ppo_vr_training")

    store.training_running = False
    return model


def train_a2c(total_timesteps: int = 10000):
    """
    Train an A2C agent on the VR environment.
    """
    env = DummyVecEnv([lambda: VRTrainingEnv(max_steps=200)])
    model = A2C(
        "MlpPolicy",
        env,
        verbose=0,
        learning_rate=7e-4,
        n_steps=5,
        gamma=0.99,
        gae_lambda=0.95,
    )

    callback = LiveTrainingCallback()
    store.training_running = True
    store.episode = 0
    store.overload_count = 0

    model.learn(total_timesteps=total_timesteps, callback=callback, progress_bar=False)

    # Save model
    model_dir = BASE_DIR / "models"
    model_dir.mkdir(parents=True, exist_ok=True)
    model.save(model_dir / "a2c_vr_training")

    store.training_running = False
    return model


def benchmark_algorithms(timesteps_per_algo: int = 5000) -> dict:
    """
    Run PPO and A2C for comparison, return metrics.
    """
    cache_file = Path("algo_benchmark.json")
    if cache_file.exists():
        with open(cache_file, "r") as f:
            return json.load(f)

    results = {}

    # PPO
    env_ppo = DummyVecEnv([lambda: VRTrainingEnv(max_steps=200)])
    model_ppo = PPO("MlpPolicy", env_ppo, verbose=0)
    model_ppo.learn(total_timesteps=timesteps_per_algo, progress_bar=False)

    # Evaluate PPO
    obs = env_ppo.reset()
    ppo_rewards = []
    for _ in range(100):
        action, _ = model_ppo.predict(obs, deterministic=True)
        obs, reward, done, info = env_ppo.step(action)
        ppo_rewards.append(float(reward[0]))
        if done[0]:
            obs = env_ppo.reset()

    results["PPO"] = {
        "mean_reward": float(np.mean(ppo_rewards)),
        "std_reward": float(np.std(ppo_rewards)),
        "timesteps": timesteps_per_algo,
    }

    # A2C
    env_a2c = DummyVecEnv([lambda: VRTrainingEnv(max_steps=200)])
    model_a2c = A2C("MlpPolicy", env_a2c, verbose=0)
    model_a2c.learn(total_timesteps=timesteps_per_algo, progress_bar=False)

    # Evaluate A2C
    obs = env_a2c.reset()
    a2c_rewards = []
    for _ in range(100):
        action, _ = model_a2c.predict(obs, deterministic=True)
        obs, reward, done, info = env_a2c.step(action)
        a2c_rewards.append(float(reward[0]))
        if done[0]:
            obs = env_a2c.reset()

    results["A2C"] = {
        "mean_reward": float(np.mean(a2c_rewards)),
        "std_reward": float(np.std(a2c_rewards)),
        "timesteps": timesteps_per_algo,
    }

    # Cache results
    with open(cache_file, "w") as f:
        json.dump(results, f, indent=2)

    return results
