# Maskan (مسكن) — Smart Real Estate Platform

Full-stack Egyptian smart real estate platform combining an **ASP.NET Core Web API** (`Maskan.API`), a **Python FastAPI ML Valuation Microservice** (`Maskan.AI`), and a **React Native Expo Mobile App** (`Maskan.Mobile`).

## System Architecture

```text
Maskan.Mobile (React Native / Expo Mobile App)
   │  REST + JWT + Multipart Upload (HTTP :5022 / API_ORIGIN)
   ▼
Maskan.API (ASP.NET Core 10 + EF Core + SQL Server)
   │  Valuation RPC (HTTP 127.0.0.1:8000)
   ▼
Maskan.AI (FastAPI + scikit-learn HistGradientBoostingRegressor)
```

## Components

- `Maskan.API/` — ASP.NET Core 10 backend (`Auth`, `Properties`, `Favorites`, `Chats`, `SavedSearches`, `Notifications`, `Users`, `Valuation`, `Health`) with EF Core migrations, Identity account lockout, rate limiting (`auth`, `valuation`, `health`), binary magic-byte upload validation (`FileService`), and automated Development seeding.
- `Maskan.AI/` — FastAPI ML inference service (`GET /health`, `POST /predict`) with pre-trained `sale_model.joblib` and `rent_model.joblib` under `artifacts/`, strict `NaN`/`Infinity` rejection (`422`), canonical EN/AR district normalization, and bilingual amenity matching.
- `Maskan.Mobile/` — React Native + TypeScript Expo app connected to `Maskan.API` via Axios and React Query.
- `start_maskan.bat` — One-click Windows launcher starting all three services.

## Team Setup Guide (Run Locally)

### Prerequisites
- **.NET 10 SDK** and **Microsoft SQL Server** (`LocalDB` or default instance `Server=.`)
- **Python 3.10+**
- **Node.js 18+** and npm
- **Android Studio Emulator** or physical phone with **Expo Go**

### Step 1: Prepare Python AI Service (`Maskan.AI`)
```powershell
cd Maskan.AI
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\python.exe tests\test_api.py
```

### Step 2: Prepare Mobile Dependencies (`Maskan.Mobile`)
```powershell
cd Maskan.Mobile
npm install
npm run typecheck
```
Configure `Maskan.Mobile/src/config.ts`:
- For **Android Emulator**: keep `export const SERVER_IP = '10.0.2.2';`
- For **Physical Phone (Expo Go)** on the same Wi-Fi network: set `SERVER_IP` to your PC's local LAN IPv4 address (for example `'192.168.1.15'`).

### Step 3: Run Backend + AI + Mobile Together
Run `start_maskan.bat` from the repository root (or launch each layer manually):
1. `Maskan.AI` starts on `http://127.0.0.1:8000`
2. `Maskan.API` automatically applies EF Core migrations (`MaskanDb`), seeds roles/districts/demo data in `Development`, and listens on `http://0.0.0.0:5022`
3. `Maskan.Mobile` starts Expo (`npx expo start` — press `a` for Android emulator or scan QR code with Expo Go)

## Security & Hardening Highlights

- `appsettings.json` holds a placeholder (`SET_VIA_ENV_OR_USER_SECRETS`) instead of a committed JWT signing key; Development keeps its local key in `appsettings.Development.json`.
- Rate limiting protects auth (`20/min`), valuation (`30/min`), and health (`30/min`) endpoints; Identity lockout enforces 5 failed attempts / 15-minute cooldown (`423 Locked`).
- Uploaded images require valid binary signatures (`Magic Bytes` for JPEG, PNG, WebP) and responses enforce `X-Content-Type-Options: nosniff`.
- EF Core property and chat queries use lightweight scoped projections instead of unbounded `.Include(Favorites)` / `.Include(Messages)` loads.

## Demo Accounts (Development Only)

When running with `ASPNETCORE_ENVIRONMENT=Development`, `DbInitializer` seeds sample accounts and listings:
- Broker 1: `ahmed@maskan.com` / `Demo@123456`
- Broker 2: `sara@maskan.com` / `Demo@123456`
- Or register a new account from the mobile app (`Buyer` role).

## Production Notes

Never deploy Development settings directly. Set real environment variables (`Jwt__Key` with 32+ chars, `ConnectionStrings__DefaultConnection`, `AiService__BaseUrl`, `Cors__AllowedOrigins`), disable `usesCleartextTraffic` in `Maskan.Mobile/app.json`, and configure `EXPO_PUBLIC_API_URL` over HTTPS.
