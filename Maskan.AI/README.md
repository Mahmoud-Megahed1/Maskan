---
title: Maskan AI Valuation
emoji: 🏠
colorFrom: green
colorTo: blue
sdk: docker
app_port: 7860
---

# Maskan AI — Real Estate Price Valuation Service

Egyptian Real Estate Price Valuation & Deal Rating microservice built with `scikit-learn` (`HistGradientBoostingRegressor`) and `FastAPI`.

## Quick Start

```powershell
# Activate virtual environment and start FastAPI on port 8000
.\.venv\Scripts\python.exe -m uvicorn src.main:app --host 0.0.0.0 --port 8000
```

- Health check: `GET http://127.0.0.1:8000/health`
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`
- Prediction endpoint: `POST http://127.0.0.1:8000/predict`

## Retrain Models

```powershell
.\.venv\Scripts\python.exe src\train.py
```

## Run Tests

```powershell
.\.venv\Scripts\python.exe tests\test_api.py
```
