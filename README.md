# IncidentDesk

A lightweight incident tracker built for DevOps teams to log, triage, discuss, and monitor service incidents.

**Live Demo:** https://incidentdesk-1yd6.onrender.com/

## Features and Functionality

- **Authentication**: User registration and login using JWT (`HS256`) and `bcryptjs` password hashing, rate-limited auth endpoints, and protected frontend routes.
- **Incident Management (CRUD)**: Create, view, edit, and delete incidents with `title`, `description`, `service`, `severity` (`Low`, `Medium`, `High`, `Critical`), `status` (`Open`, `In Progress`, `Resolved`), and `assignee`. Creator ownership is enforced on updates and deletes.
- **Search, Filter & Pagination**: Case-insensitive search across title, description, service, and assignee; filters by status and severity; and paginated results.
- **Incident Comments**: Chronological comment thread on each incident detail page, with transactional cleanup when an incident is deleted.
- **Dashboard**: Live summary counts and percentage breakdowns by status and severity, plus the 5 most recent incidents.
- **Public Home Page & Branding**: Landing page at `/` with context-aware navigation and a custom IncidentDesk SVG logo/favicon.
- **Validation & Error Handling**: Request validation (`express-validator`) on the backend, form validation on the frontend, and a centralized Express error handler.

## Technologies Used

- **Backend**: Node.js, Express, MongoDB, Mongoose, `bcryptjs`, `jsonwebtoken`, `express-validator`
- **Frontend**: React (Vite), React Router, Axios
- **Testing**: Jest, Supertest

## Application Architecture

```text
├── server/
│   ├── src/
│   │   ├── config/        # MongoDB connection helper & JWT config
│   │   ├── controllers/   # Auth, Incident, and Comment request handlers
│   │   ├── middleware/    # JWT auth guard, rate limiter, validation runner, central error handler
│   │   ├── models/        # Mongoose schemas (User, Incident, Comment)
│   │   ├── routes/        # Express route definitions
│   │   ├── validators/    # express-validator rule sets
│   │   ├── app.js         # Express app setup (imported by server.js and tests)
│   │   └── server.js      # Entry point that validates config, connects DB, and starts HTTP server
│   └── tests/             # Jest + Supertest API integration tests
├── client/
│   ├── public/            # Static assets (favicon.svg)
│   └── src/
│       ├── components/    # Layout, Logo, ProtectedRoute, IncidentForm, CommentSection, Badges
│       ├── context/       # AuthContext for session state
│       ├── hooks/         # useAuth hook
│       ├── pages/         # HomePage, DashboardPage, IncidentsPage, IncidentDetailPage, Login/Register
│       └── services/      # Axios instance + API service modules
└── screenshot/
    ├── incidentdesk images/
    └── code0 images/
```

## Setup and Installation Instructions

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

## Instructions to Run the Application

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

### IncidentDesk Application

- **Home Page**
  ![IncidentDesk Home Page](./screenshot/incidentdesk%20images/01-home-page.png)
- **Register Page**
  ![IncidentDesk Register Page](./screenshot/incidentdesk%20images/02-register-page.png)
- **Sign In Page**
  ![IncidentDesk Login Page](./screenshot/incidentdesk%20images/03-login-page.png)
- **Dashboard — Status & Severity Breakdown**
  ![IncidentDesk Dashboard Stats](./screenshot/incidentdesk%20images/04-dashboard-stats.png)
- **Dashboard — Recent Incidents**
  ![IncidentDesk Dashboard Recent Incidents](./screenshot/incidentdesk%20images/05-dashboard-recent-incidents.png)
- **Incidents List, Search & Filters**
  ![IncidentDesk Incidents List and Filters](./screenshot/incidentdesk%20images/06-incidents-list-filters.png)
- **Incident Detail View**
  ![IncidentDesk Incident Detail](./screenshot/incidentdesk%20images/07-incident-detail.png)
- **Incident Comment Thread**
  ![IncidentDesk Incident Comments](./screenshot/incidentdesk%20images/08-incident-comments.png)

## Known Limitations

- `assignee` is stored as a free-text string rather than a `User` reference, so there is no user directory dropdown or assignment notification.
- Only the user who created an incident can update or delete it (there are no separate admin/responder roles).
- Comments support creating and viewing, without editing or deleting individual comments.
- Dashboard data updates on page load rather than real-time WebSockets.

## AI Development Experience — Code0 usage

CodeZero (Code0) was used inside VS Code alongside manual development to review backend security, verify fixes, expand API test coverage, and suggest clean frontend refactors.

### Specific Tasks Where Code0 Was Used

1. **Security & Validation Code Review**: Reviewed `server/src/middleware/auth.js`, `server/src/controllers/authController.js`, and `server/src/controllers/incidentController.js` to flag missing ownership checks, non-transactional incident deletion, unvalidated `search` query parameters, missing `JWT_SECRET` checks, lack of login rate limiting, and missing password max-length validation.
2. **Ownership & Transactional Delete Verification**: Checked the diff in `server/src/controllers/incidentController.js` constraining `PATCH`/`DELETE` operations to the incident creator (`createdBy`) and wrapping comment + incident deletion inside a Mongoose transaction (`session.withTransaction`).
3. **API Test Coverage Expansion**: Inspected `server/tests/incidents.test.js` and added missing test cases for missing `title` (`400`), invalid `severity` (`400`), unauthorized cross-user updates/deletes (`403`), and repeated `search` query parameters (`400`).
4. **Frontend Readability Refactoring**: Reviewed `client/src/pages/IncidentsPage.jsx` and proposed consolidating duplicated `status` and `severity` filter `onChange` state updates into a single `handleFilterChange(field, value)` helper.

### Code0 Screenshots

- **Auth & Incident Security Review (Start)**
  ![Code0 Auth and Incident Review Start](./screenshot/code0%20images/01-code0-auth-incident-review-start.png)
- **Auth & Incident Security Findings**
  ![Code0 Auth and Incident Findings](./screenshot/code0%20images/02-code0-auth-incident-findings.png)
- **Deep Security & Validation Review (Start)**
  ![Code0 Deep Security Review Start](./screenshot/code0%20images/03-code0-deep-security-review-start.png)
- **Deep Security & Validation Findings**
  ![Code0 Deep Security Findings](./screenshot/code0%20images/04-code0-deep-security-findings.png)
- **Ownership Fix Verification**
  ![Code0 Ownership Fix Verification](./screenshot/code0%20images/05-code0-ownership-fix-check.png)
- **Ownership Update Diff**
  ![Code0 Ownership Update Diff](./screenshot/code0%20images/06-code0-ownership-update-diff.png)
- **Transactional Delete Diff**
  ![Code0 Transactional Delete Diff](./screenshot/code0%20images/07-code0-transactional-delete-diff.png)
- **Incident API Test Coverage Expansion**
  ![Code0 Incident Test Coverage](./screenshot/code0%20images/08-code0-incident-test-coverage.png)
- **Frontend Filter Refactor Suggestion**
  ![Code0 Frontend Filter Refactor](./screenshot/code0%20images/09-code0-frontend-filter-refactor.png)
