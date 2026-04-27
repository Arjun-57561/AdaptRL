from fastapi import APIRouter
from ..schemas.reward import RewardRequest, RewardResponse

router = APIRouter(prefix="/api/reward", tags=["reward"])


@router.post("/evaluate", response_model=RewardResponse)
def evaluate_reward(payload: RewardRequest):
    reward = (
        payload.alpha * payload.accuracy_gain
        - payload.beta * payload.stress_penalty
        + payload.gamma * payload.engagement_bonus
        - payload.delta * payload.overload_flag
    )
    return RewardResponse(reward=round(reward, 4))
