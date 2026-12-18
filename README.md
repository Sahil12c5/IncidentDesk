# IncidentDesk

A lightweight incident tracker built for DevOps teams to log, triage, discuss, and monitor service incidents.

## Features

- **Authentication**: User registration and login using JWT and `bcryptjs` password hashing, with protected routes.
- **Incident Management (CRUD)**: Create, view, edit, and delete incidents with `title`, `description`, `service`, `severity` (`Low`, `Medium`, `High`, `Critical`), `status` (`Open`, `In Progress`, `Resolved`), and `assignee`.
- **Search, Filter & Pagination**: Case-insensitive search across title/description/service/assignee, filters by status and severity, and paginated results.
- **Incident Comments**: Chronological comment thread on each incident detail page.
- **Dashboard**: Live summary counts and percentage breakdowns by status and severity, plus recent incidents.
- **Validation & Error Handling**: Request validation (`express-validator`) on the backend, form validation on the frontend, and a centralized Express error handler.

## Tech Stack

- **Backend**: Node.js, Express, MongoDB, Mongoose, `bcryptjs`, `jsonwebtoken`, `express-validator`
- **Frontend**: React (Vite), React Router, Axios
- **Testing**: Jest, Supertest

## Architecture

```text
├── server/
│   ├── src/
│   │   ├── config/        # MongoDB connection helper
│   │   ├── controllers/   # Auth, Incident, and Comment request handlers
│   │   ├── middleware/    # JWT auth guard, validation runner, central error handler
│   │   ├── models/        # Mongoose schemas (User, Incident, Comment)
│   │   ├── routes/        # Express route definitions
│   │   ├── validators/    # express-validator rule sets
│   │   ├── app.js         # Express app setup (imported by server.js and tests)
│   │   └── server.js      # Entry point that connects DB and starts HTTP server
│   └── tests/             # Jest + Supertest API integration tests
└── client/
    └── src/
        ├── components/    # Layout, ProtectedRoute, IncidentForm, CommentSection, Badges
        ├── context/       # AuthContext for session state
        ├── hooks/         # useAuth hook
        ├── pages/         # DashboardPage, IncidentsPage, IncidentDetailPage, Login/Register
        └── services/      # Axios instance + API service modules
```

## Setup

### 1. Configure Environment Variables

Copy the example environment files and fill in your values (never commit `.env` files):

```powershell
# Backend
Copy-Item server/.env.example server/.env

# Frontend
Copy-Item client/.env.example client/.env
```

Update `server/.env`:
- `PORT`: API port (default `5000`)
- `MONGO_URI`: Your MongoDB or MongoDB Atlas connection string
- `JWT_SECRET`: A strong random secret string
- `JWT_EXPIRES_IN`: Token lifetime (e.g., `7d`)
- `CLIENT_URL`: Frontend origin for CORS (default `http://localhost:5173`)

### 2. Install Dependencies

```powershell
cd server
npm install

cd ../client
npm install
```

## Run Steps

Start the backend and frontend in two separate terminals:

```powershell
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm run dev
```

### Run API Tests

```powershell
cd server
npm test
```

## Screenshots

- **Dashboard**: _[Add screenshot here]_
- **Incidents List & Filters**: _[Add screenshot here]_
- **Incident Detail & Comments**: _[Add screenshot here]_

## Known Limitations

- `assignee` is stored as a free-text string rather than a `User` reference, so there is no user directory dropdown or assignment notification.
- Any authenticated user can edit or delete any incident (no role-based access control / admin roles).
- Comments support creating and viewing, without editing or deleting individual comments.
- Dashboard data updates on page load rather than real-time WebSockets.

## Code0 usage

