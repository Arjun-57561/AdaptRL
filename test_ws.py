import asyncio
import websockets
import json

async def test_ws():
    uri = 'ws://localhost:8000/ws/live'
    async with websockets.connect(uri) as websocket:
        print('WS Connected')
        for i in range(3):
            message = await websocket.recv()
            data = json.loads(message)
            print(f'Tick {i+1}: episode={data.get("episode")} hr={data.get("heart_rate")} eeg={data.get("eeg_stress")}')
