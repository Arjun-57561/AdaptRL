# 🚀 AdaptRL Deployment Guide

## Quick Start Options

### Option 1: Docker Compose (Recommended)

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/adaptrl.git
cd adaptrl

# Start full stack
docker-compose up --build

# Access:
# - Frontend: http://localhost:3000
# - Backend API: http://localhost:8000
# - API Docs: http://localhost:8000/docs
```

### Option 2: Local Development

```bash
# Backend
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

---

## 🔐 Security Configuration

### API Key Authentication

Training endpoints are protected by API key authentication.

**1. Backend Setup (`backend/.env`):**
```bash
APP_NAME=AdaptRL Backend
CORS_ORIGINS=http://localhost:3000
API_KEY=your-secret-key-here
```

**2. Frontend Setup (`frontend/.env.local`):**
```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000/ws/live
NEXT_PUBLIC_API_KEY=your-secret-key-here
```

**3. Disable Authentication (Development Only):**
Leave `API_KEY` empty in `backend/.env`:
```bash
API_KEY=
```

---

## 🐳 Docker Deployment

### Build Images

```bash
# Backend only
docker build -t adaptrl-backend ./backend

# Frontend only
docker build -t adaptrl-frontend ./frontend

# Both with docker-compose
docker-compose build
```

### Run Containers

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### Persist Trained Models

Models are automatically persisted in `./backend/models/` via Docker volume mount.

---

## ☁️ Cloud Deployment

### Deploy to Railway

1. Install Railway CLI:
```bash
npm install -g @railway/cli
```

2. Login and initialize:
```bash
railway login
railway init
```

3. Deploy backend:
```bash
cd backend
railway up
```

4. Deploy frontend:
```bash
cd frontend
railway up
```

5. Set environment variables in Railway dashboard

### Deploy to Vercel (Frontend) + Railway (Backend)

**Frontend (Vercel):**
```bash
cd frontend
vercel
```

Set environment variables in Vercel dashboard:
- `NEXT_PUBLIC_API_BASE_URL`
- `NEXT_PUBLIC_WS_URL`
- `NEXT_PUBLIC_API_KEY`

**Backend (Railway):**
```bash
cd backend
railway up
```

Set environment variables in Railway dashboard:
- `CORS_ORIGINS` (include your Vercel URL)
- `API_KEY`

---

## 🧪 Testing

### Backend Tests

```bash
cd backend
pytest
```

### Frontend Build Test

```bash
cd frontend
npm run build
npm start
```

---

## 📊 Algorithm Training

### Available Algorithms

1. **PPO (Proximal Policy Optimization)** - Stable, high performance
2. **A2C (Advantage Actor-Critic)** - Fast, moderate performance
3. **SAC (Soft Actor-Critic)** - Continuous action space (via wrapper)

### Training via API

```bash
# PPO Training
curl -X POST "http://localhost:8000/api/training/start_ppo_training?timesteps=10000" \
  -H "X-API-Key: your-secret-key-here"

# A2C Training
curl -X POST "http://localhost:8000/api/training/start_a2c_training?timesteps=10000" \
  -H "X-API-Key: your-secret-key-here"

# SAC Training
curl -X POST "http://localhost:8000/api/training/start_sac_training?timesteps=10000" \
  -H "X-API-Key: your-secret-key-here"
```

### Training via UI

1. Navigate to "Agent" page
2. Click "Train PPO", "Train A2C", or "Train SAC"
3. Training runs in background
4. Models saved to `backend/models/`

---

## 🔧 Troubleshooting

### Port Already in Use

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

### WebSocket Connection Failed

1. Check backend is running on port 8000
2. Verify `NEXT_PUBLIC_WS_URL` in frontend `.env.local`
3. Check CORS settings in backend `.env`

### Model Loading Failed

1. Ensure `backend/models/` directory exists
2. Train a model first before running simulation
3. Check file permissions on models directory

### Docker Build Failed

```bash
# Clear Docker cache
docker system prune -a

# Rebuild without cache
docker-compose build --no-cache
```

---

## 📈 Performance Optimization

### Backend

- Use ProcessPoolExecutor for training (already configured)
- Enable model caching (already configured)
- Benchmark results cached to `algo_benchmark.json`

### Frontend

- Chart.js init-once pattern (already configured)
- WebSocket reconnection with exponential backoff
- Optimized re-renders with React.memo

---

## 🔒 Production Checklist

- [ ] Set strong `API_KEY` in backend `.env`
- [ ] Update `CORS_ORIGINS` to production URLs
- [ ] Enable HTTPS for WebSocket (wss://)
- [ ] Set `NODE_ENV=production` for frontend
- [ ] Configure rate limiting (optional)
- [ ] Set up monitoring and logging
- [ ] Backup trained models regularly
- [ ] Review security headers

---

## 📚 Additional Resources

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Stable-Baselines3 Documentation](https://stable-baselines3.readthedocs.io/)
- [Docker Documentation](https://docs.docker.com/)

---

## 🆘 Support

For issues and questions:
1. Check existing GitHub issues
2. Review documentation
3. Create new issue with:
   - Environment details
   - Error logs
   - Steps to reproduce
