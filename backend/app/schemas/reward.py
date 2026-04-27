from pydantic import BaseModel


class RewardRequest(BaseModel):
    alpha: float
    beta: float
    gamma: float
    delta: float
    accuracy_gain: float
    stress_penalty: float
    engagement_bonus: float
    overload_flag: int


class RewardResponse(BaseModel):
    reward: float
