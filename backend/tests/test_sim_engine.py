import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pytest
import numpy as np
from app.services.vr_env import VRTrainingEnv
from app.services import rl_trainer


def test_vr_env_initialization():
    """Test that VRTrainingEnv initializes correctly."""
    env = VRTrainingEnv(max_steps=200)
    assert env.observation_space.shape == (7,)
    assert env.action_space.n == 9


def test_vr_env_reset():
    """Test environment reset."""
    env = VRTrainingEnv(max_steps=200)
    obs, info = env.reset()
    assert obs.shape == (7,)
    assert obs[6] == 0.0  # episode_progress should be 0
    assert "step" in info


def test_vr_env_step():
    """Test environment step."""
    env = VRTrainingEnv(max_steps=200)
    obs, info = env.reset()
    
    action = 4  # enemy_delta=0, complexity=MED
    next_obs, reward, terminated, truncated, info = env.step(action)
    
    assert next_obs.shape == (7,)
    assert isinstance(reward, float)
    assert isinstance(terminated, bool)
    assert isinstance(truncated, bool)
    assert "step" in info


def test_vr_env_episode_completion():
    """Test that episode completes after max_steps."""
    env = VRTrainingEnv(max_steps=10)
    obs, info = env.reset()
    
    for i in range(10):
        obs, reward, terminated, truncated, info = env.step(0)
        if i < 9:
            assert not truncated
        else:
            assert truncated


def test_action_map():
    """Test that all actions are valid."""
    env = VRTrainingEnv(max_steps=200)
    obs, info = env.reset()
    
    for action in range(9):
        obs, reward, terminated, truncated, info = env.step(action)
        if not (terminated or truncated):
            assert obs.shape == (7,)


def test_reward_bounds():
    """Test that rewards are clipped to [-1, 1]."""
    env = VRTrainingEnv(max_steps=200)
    obs, info = env.reset()
    
    for _ in range(50):
        obs, reward, terminated, truncated, info = env.step(np.random.randint(0, 9))
        assert -1.0 <= reward <= 1.0
        if terminated or truncated:
            break


def test_benchmark_algorithms():
    """Test that benchmark runs without errors."""
    results = rl_trainer.benchmark_algorithms(timesteps_per_algo=100)
    
    assert "PPO" in results
    assert "A2C" in results
    assert "mean_reward" in results["PPO"]
    assert "std_reward" in results["PPO"]
    assert "mean_reward" in results["A2C"]
    assert "std_reward" in results["A2C"]
