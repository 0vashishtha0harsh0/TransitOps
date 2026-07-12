# Transitops

A transport operations dashboard with a React + Vite frontend and an Express + Sequelize backend.

## Project structure

- `frontend/` — React application powered by Vite, Tailwind CSS, and Recharts.
- `backend/` — Express API using Sequelize and SQLite.

## Setup

Install dependencies separately for each folder.

## Demo Credentials

The backend seed includes the following demo users. All users use the same password:

- `fleet@transitops.in` / `password123` — Fleet Manager
- `dispatcher@transitops.in` / `password123` — Dispatcher
- `safety@transitops.in` / `password123` — Safety Officer
- `finance@transitops.in` / `password123` — Financial Analyst

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
npm run dev
```

## Build

### Frontend production build

```bash
cd frontend
npm run build
```

### Backend seed data

```bash
cd backend
npm run seed
```

## Notes

- The frontend and backend run independently.
- Make sure the backend is running before using the dashboard if it depends on API data.
- If you need a production backend start command, use `npm start` from `backend/`.

## Demo Credentials

The backend seed includes the following demo users. All users use the same password:

- `fleet@transitops.in` / `password123` — Fleet Manager
- `dispatcher@transitops.in` / `password123` — Dispatcher
- `safety@transitops.in` / `password123` — Safety Officer
- `finance@transitops.in` / `password123` — Financial Analyst
