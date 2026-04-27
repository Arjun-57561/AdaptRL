from fastapi import APIRouter
from ..services import rl_trainer
from ..services.state_store import store

router = APIRouter(prefix="/api/algorithms", tags=["algorithms"])


@router.get("/compare")
def compare():
    """
    Return benchmark results comparing PPO, A2C, and SAC.
    Results are cached after first run.
    """
    results = rl_trainer.benchmark_algorithms(timesteps_per_algo=5000)
    
    # Format for frontend
    return {
        "metrics": {
            "ppo": {
                "final_reward": results["PPO"]["mean_reward"],
                "convergence_step": results["PPO"]["timesteps"],
                "stability": "High",
                "overload_events": store.overload_count,
            },
            "a2c": {
                "final_reward": results["A2C"]["mean_reward"],
                "convergence_step": results["A2C"]["timesteps"],
                "stability": "Medium",
                "overload_events": store.overload_count,
            },
            "sac": {
                "final_reward": results["SAC"]["mean_reward"],
                "convergence_step": results["SAC"]["timesteps"],
                "stability": "High",
                "overload_events": store.overload_count,
            },
        }
    }
