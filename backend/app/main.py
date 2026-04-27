import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from .core.config import settings
from .routers import health, dashboard, algorithms, session, biometrics, logs, training, reward
from .services.sim_engine import tick
from .services.websocket_manager import manager
from .services import rl_trainer


async def live_broadcast_loop():
    while True:
        payload = tick()
        await manager.broadcast_json(payload)
        await asyncio.sleep(1.5)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Run benchmark in thread pool — does NOT block the event loop
    loop = asyncio.get_event_loop()
    await loop.run_in_executor(None, rl_trainer.benchmark_algorithms, 5000)
    
    task = asyncio.create_task(live_broadcast_loop())
    yield
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass


app = FastAPI(title=settings.app_name, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(dashboard.router)
app.include_router(algorithms.router)
app.include_router(session.router)
app.include_router(biometrics.router)
app.include_router(logs.router)
app.include_router(training.router)
app.include_router(reward.router)


@app.websocket("/ws/live")
async def websocket_live(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)
