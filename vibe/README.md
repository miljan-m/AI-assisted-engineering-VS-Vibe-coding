# Praćenje zadataka (Task Tracker)

Jednostavna full-stack web aplikacija za praćenje zadataka:
- **Backend:** .NET 10 Minimal API (`vibe/backend`)
- **Frontend:** React + JavaScript + Vite (`vibe/frontend`)

## Pokretanje

### 1. Backend (.NET 10 Minimal API)
```powershell
cd vibe/backend
dotnet run
```
API se pokreće na `http://localhost:5000`. Podaci se čuvaju u `vibe/backend/Data/tasks.json`.

### 2. Frontend (React + Vite)
U drugom terminalu:
```powershell
cd vibe/frontend
npm install
npm run dev
```
Frontend se pokreće na `http://localhost:5173` i prosleđuje `/api` zahteve ka backend-u.
