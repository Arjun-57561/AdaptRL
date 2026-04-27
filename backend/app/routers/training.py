import asyncio
from concurrent.futures import ProcessPoolExecutor
from fastapi import APIRouter, Depends
from ..schemas.training import TrainingStatus
from ..services.state_store import store
from ..services import rl_trainer
from ..core.auth import require_api_key

router = APIRouter(prefix="/api/training", tags=["training"])

# One dedicated process for long-running training — keeps request workers free
_executor = ProcessPoolExecutor(max_workers=1)


@router.post("/start", response_model=TrainingStatus)
def start_training():
    store.training_running = True
    return TrainingStatus(training_running=True, message="Training started")


@router.post("/pause", response_model=TrainingStatus)
def pause_training():
    store.training_running = False
    return TrainingStatus(training_running=False, message="Training paused")


@router.post("/reset", response_model=TrainingStatus)
def reset_training():
    store.training_running = False
    store.episode = 0
    store.reward = 0.0
    store.logs.clear()
    store.overload_count = 0
    store.hr_history.clear()
    store.eeg_history.clear()
    store.fatigue_history.clear()
    return TrainingStatus(training_running=False, message="Training reset")


@router.post("/start_ppo_training", response_model=TrainingStatus)
async def start_ppo_training(
    timesteps: int = 10000,
    _key: str = Depends(require_api_key),
):
    """Start PPO training in the background."""
    loop = asyncio.get_event_loop()
    loop.run_in_executor(_executor, rl_trainer.train_ppo, timesteps)
    return TrainingStatus(
        training_running=True, message=f"PPO training started ({timesteps} steps)"
    )


@router.post("/start_a2c_training", response_model=TrainingStatus)
async def start_a2c_training(
    timesteps: int = 10000,
    _key: str = Depends(require_api_key),
):
    """Start A2C training in the background."""
    loop = asyncio.get_event_loop()
    loop.run_in_executor(_executor, rl_trainer.train_a2c, timesteps)
    return TrainingStatus(
        training_running=True, message=f"A2C training started ({timesteps} steps)"
    )


@router.post("/start_sac_training", response_model=TrainingStatus)
async def start_sac_training(
    timesteps: int = 10000,
    _key: str = Depends(require_api_key),
):
    """Start SAC training in the background."""
    loop = asyncio.get_event_loop()
    loop.run_in_executor(_executor, rl_trainer.train_sac, timesteps)
    return TrainingStatus(
        training_running=True, message=f"SAC training started ({timesteps} steps)"
    )
