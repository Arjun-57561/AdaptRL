import gymnasium as gym
import numpy as np
from gymnasium import spaces


class VRTrainingEnv(gym.Env):
    """
    Custom Gymnasium environment for Adaptive VR Training.
    Observation: 7D vector [accuracy, reaction_time, heart_rate_norm,
                             eeg_stress, error_streak_norm, gaze_drift, episode_progress]
    Actions: 9 discrete (3 enemy_delta × 3 complexity)
    """

    metadata = {"render_modes": []}

    ACTION_MAP = {
        0: {"enemy_delta": -5, "complexity": "LOW"},
        1: {"enemy_delta": -5, "complexity": "MED"},
        2: {"enemy_delta": -5, "complexity": "HIGH"},
        3: {"enemy_delta":  0, "complexity": "LOW"},
        4: {"enemy_delta":  0, "complexity": "MED"},
        5: {"enemy_delta":  0, "complexity": "HIGH"},
        6: {"enemy_delta": +5, "complexity": "LOW"},
        7: {"enemy_delta": +5, "complexity": "MED"},
        8: {"enemy_delta": +5, "complexity": "HIGH"},
    }

    def __init__(self, max_steps: int = 200):
        super().__init__()
        self.max_steps = max_steps
        self.observation_space = spaces.Box(
            low=np.zeros(7, dtype=np.float32),
            high=np.ones(7, dtype=np.float32),
            dtype=np.float32,
        )
        self.action_space = spaces.Discrete(9)
        self._step = 0
        self._state = self._initial_state()

    # ------------------------------------------------------------------
    def _initial_state(self) -> np.ndarray:
        return np.array(
            [0.5, 0.5, 0.5, 0.3, 0.1, 0.1, 0.0], dtype=np.float32
        )

    def _get_obs(self) -> np.ndarray:
        return self._state.copy()

    def _get_info(self) -> dict:
        return {"step": self._step}

    # ------------------------------------------------------------------
    def reset(self, *, seed=None, options=None):
        super().reset(seed=seed)
        self._step = 0
        self._state = self._initial_state()
        noise = self.np_random.uniform(-0.1, 0.1, size=7).astype(np.float32)
        self._state = np.clip(self._state + noise, 0.0, 1.0)
        self._state[6] = 0.0  # episode_progress always 0 at start
        return self._get_obs(), self._get_info()

    # ------------------------------------------------------------------
    def step(self, action: int):
        act = self.ACTION_MAP[action]
        enemy_delta = act["enemy_delta"]
        complexity   = act["complexity"]

        acc    = float(self._state[0])
        rt     = float(self._state[1])
        hr     = float(self._state[2])   # normalised 0-1 (maps to 40-180 BPM)
        eeg    = float(self._state[3])
        err    = float(self._state[4])
        gaze   = float(self._state[5])

        # ── Reward ────────────────────────────────────────────────────
        delta_acc       =  0.5 * (acc - 0.5)
        stress_penalty  = -0.3 * max(0.0, eeg - 0.5)
        engagement_bonus = 0.2 * (1.0 - abs(acc - 0.75))
        overload_flag   = -0.4 * float(hr > 0.8 or eeg > 0.8)
        reward = delta_acc + stress_penalty + engagement_bonus + overload_flag
        reward = float(np.clip(reward, -1.0, 1.0))

        # ── Next state simulation ──────────────────────────────────────
        complexity_val = {"LOW": -0.05, "MED": 0.0, "HIGH": 0.05}[complexity]
        enemy_effect   = enemy_delta / 100.0

        new_acc  = np.clip(acc  + 0.02 - complexity_val + self.np_random.normal(0, 0.03), 0, 1)
        new_rt   = np.clip(rt   - 0.01 + complexity_val + self.np_random.normal(0, 0.02), 0, 1)
        new_hr   = np.clip(hr   + enemy_effect * 0.5 + self.np_random.normal(0, 0.02), 0, 1)
        new_eeg  = np.clip(eeg  + enemy_effect * 0.3 + self.np_random.normal(0, 0.02), 0, 1)
        new_err  = np.clip(err  + (0.05 if acc < 0.4 else -0.03), 0, 1)
        new_gaze = np.clip(gaze + self.np_random.normal(0, 0.02), 0, 1)

        self._step += 1
        progress = self._step / self.max_steps

        self._state = np.array(
            [new_acc, new_rt, new_hr, new_eeg, new_err, new_gaze, progress],
            dtype=np.float32,
        )

        terminated = bool(hr > 0.95 or eeg > 0.95)   # overload
        truncated  = self._step >= self.max_steps

        return self._get_obs(), reward, terminated, truncated, self._get_info()
