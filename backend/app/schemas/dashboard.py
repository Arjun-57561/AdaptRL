from pydantic import BaseModel


class DashboardSummary(BaseModel):
    training_episodes: int
    avg_reward: float
    overload_events: int
    policy_convergence: float
