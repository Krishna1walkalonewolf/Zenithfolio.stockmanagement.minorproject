# Zenithfolio — Financial Intelligence & Portfolio Forecasting Platform

Full-stack AI wealth management platform featuring a **React + Vite** dashboard (`frontend/`) and a **FastAPI + PyTorch (LSTM & GRU) + XGBoost + TextBlob + SQLite** backend (`backend/`).

## Deployment Architecture
- **Frontend (`frontend/`)**: Deployed on **Vercel** (set **Root Directory** to `frontend`, **Environment Variable** `VITE_API_URL` to your hosted backend URL).
- **Backend (`backend/`)**: Deployed via Docker on **Hugging Face Spaces** (port `7860`, 16 GB RAM free tier for PyTorch & XGBoost).

## Local Development
Run `Start_Zenithfolio.bat` on Windows, or start each service manually:
- Backend: `cd backend && uvicorn main:app --reload --port 8000`
- Frontend: `cd frontend && npm run dev`
