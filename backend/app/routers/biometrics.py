from fastapi import APIRouter
from ..services.state_store import store

router = APIRouter(prefix="/api/biometrics", tags=["biometrics"])


@router.get("/history")
def biometrics_history():
    return {
        "heart_rate": store.hr_history or [store.heart_rate],
        "eeg_stress": store.eeg_history or [store.eeg_stress],
        "fatigue_score": store.fatigue_history or [store.fatigue_score],
    }
