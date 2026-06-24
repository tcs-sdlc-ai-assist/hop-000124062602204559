# Hop — Modern Link Shortener

Hop is a modern link shortener with branded short links and real-time click analytics. Create custom short URLs, track clicks as they happen, and gain insights into your audience — all through a clean, intuitive interface.

## Tech Stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React 18 + Vite + TypeScript        |
| Backend  | Node.js + Express + TypeScript      |
| Database | MongoDB Atlas (Mongoose ODM)        |
| Auth     | JWT (HS256, Bearer token)           |

## Prerequisites

- **Node.js** 18+ and npm 9+
- **MongoDB** — a local instance or a MongoDB Atlas connection string

## Getting Started

### 1. Clone the repository

```bash
git clone <repo-url>
cd hop
```

### 2. Start the backend

```bash
cd backend
cp .env.example .env   # review and adjust values
npm install
npm run dev
```

The API server starts at **http://localhost:5000**.

### 3. Start the frontend

Open a second terminal:

```bash
cd frontend
cp .env.example .env   # review and adjust values
npm install
npm run dev
```

The Vite dev server starts at **http://localhost:5173**.

### 4. Open the app

Navigate to [http://localhost:5173](http://localhost:5173) in your browser.

## Docker

Bring up all services (frontend, backend, MongoDB) with a single command:

```bash
docker-compose up --build
```

| Service  | URL                          |
| -------- | ---------------------------- |
| Frontend | http://localhost:3000         |
| Backend  | http://localhost:5000         |
| MongoDB  | mongodb://localhost:27017/hop |

To stop:

```bash
docker-compose down
```

To stop and remove persisted data:

```bash
docker-compose down -v
```

## Environment Variables

Each tier has its own `.env.example` documenting every variable the service reads:

- **Backend** — `backend/.env.example`
- **Frontend** — `frontend/.env.example`

Copy each `.env.example` to `.env` and fill in the values before running locally. The Docker Compose file injects its own defaults so `docker-compose up` works out of the box.

## API Documentation

The full API contract — endpoints, request/response shapes, pagination, auth headers, and trailing-slash conventions — is documented in:

```
contract/API_CONTRACT.md
```

All backend routes are versioned under `/api/v1`. A health-check endpoint is available at `GET /api/health`.

## Project Structure

```
hop/
├── backend/          # Express + TypeScript API
├── frontend/         # React + Vite + TypeScript SPA
├── contract/         # Shared API contract
├── docker-compose.yml
├── .gitignore
└── README.md
```

## License

This project is **private and proprietary**. All rights reserved. Unauthorized copying, distribution, or modification is strictly prohibited.
