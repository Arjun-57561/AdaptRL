from fastapi import APIRouter
from ..services.state_store import store

router = APIRouter(prefix="/api/logs", tags=["logs"])


@router.get("/events")
def events():
    return {"logs": store.logs[-20:]}
