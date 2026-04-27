from fastapi import APIRouter
from ..services.state_store import store

router = APIRouter(prefix="/api/session", tags=["session"])


@router.get("/current")
def current_session():
    return {
        "trainee_name": "Trainee #007",
        **store.snapshot()
    }
