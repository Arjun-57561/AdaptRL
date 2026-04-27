# ⚡ Quick Start Guide

## 🚀 Get Running in 5 Minutes

### Prerequisites

- Python 3.10+
- Node.js 20+
- Git

### Step 1: Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/adaptrl.git
cd adaptrl
```

### Step 2: Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Create environment file
cp .env.example .env

# Start backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend will be available at: http://localhost:8000

### Step 3: Frontend Setup (New Terminal)

```bash
cd frontend

# Install dependencies
npm install

# Start frontend
npm run dev
```

Frontend will be available at: http://localhost:3000

### Step 4: Access Dashboard

Open http://localhost:3000 in your browser

---

## 🎯 What You'll See

1. **Dashboard** - Real-time training metrics and KPIs
2. **Agent** - Policy training console with PPO/A2C/SAC
3. **Biometrics** - Live heart rate, EEG, and fatigue monitoring
4. **Compare** - Algorithm performance comparison
5. **MDP** - Markov Decision Process visualization
6. **Reward** - Reward function tuning interface
7. **Report** - Training session reports

---

## 🧪 Try It Out

### Start Simulation

1. Dashboard loads with live data automatically
2. Click "Start Training" to begin simulation
3. Watch real-time metrics update every 1.5 seconds

### Train RL Models

1. Go to "Agent" page
2. Click "Train PPO" (or A2C/SAC)
3. Training runs in background
4. Model saved to `backend/models/`

### View Biometrics

1. Go to "Biometrics" page
2. See live heart rate, EEG stress, and fatigue
3. Circular gauges update in real-time

---

## 🐳 Docker Alternative

```bash
# One command to start everything
docker-compose up --build

# Access:
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
```

---

## 🔧 Common Issues

### Port 3000 Already in Use

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

### Backend Not Starting

```bash
# Check Python version
python --version  # Should be 3.10+

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

### Frontend Not Starting

```bash
# Clear node_modules
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Next Steps

- Read [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment
- Read [TECHNICAL_SUMMARY.md](TECHNICAL_SUMMARY.md) for architecture details
- Read [README.md](README.md) for full documentation

---

## 🆘 Need Help?

1. Check [GitHub Issues](https://github.com/YOUR_USERNAME/adaptrl/issues)
2. Review [TECHNICAL_SUMMARY.md](TECHNICAL_SUMMARY.md)
3. Create new issue with error logs
