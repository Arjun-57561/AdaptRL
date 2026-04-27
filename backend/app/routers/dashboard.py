from fastapi import APIRouter
from ..schemas.dashboard import DashboardSummary
from ..services.state_store import store, MAX_EPISODES

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/summary", response_model=DashboardSummary)
def summary():
    return DashboardSummary(
        training_episodes=store.episode,
        avg_reward=round(store.reward, 3),
        overload_events=store.overload_count,
        policy_convergence=min(100.0, (store.episode / MAX_EPISODES) * 100),
    )


@router.get("/overview")
def overview():
    """Alternative endpoint that returns the same data as /summary"""
    return {
        "training_episodes": store.episode,
        "avg_reward": round(store.reward, 3),
        "overload_events": store.overload_count,
        "policy_convergence": min(100.0, (store.episode / MAX_EPISODES) * 100),
    }
