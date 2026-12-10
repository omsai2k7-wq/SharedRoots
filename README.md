readme # SharedRoots

SharedRoots is a community resource portal that helps members share useful items, request resources, report local problems, and track community requests.

## Features

- Member registration and login with hashed passwords
- Resource sharing with categories, availability, and location details
- Borrowing requests with pending, approved, rejected, and returned states
- Community problem reporting and resolution tracking
- Search and category filtering for shared resources
- Session-based authentication

## Tech Stack

- **Backend:** Node.js, Express 5
- **Frontend:** HTML, CSS, vanilla JavaScript
- **Authentication:** `express-session`, `bcryptjs`
- **Storage:** Local JSON files
- **Package Manager:** npm

## Project Structure

```text
frontend/
  css/
    style.css          # Shared responsive styles
  js/
    auth.js            # Registration, login, and logout
    dashboard.js       # Member dashboard
    resources.js       # Resource browsing
    requests.js         # Sent and received requests
    problems.js         # Community problem reports
  *.html               # Public and authenticated pages

backend/
  server.js            # Express entry point and route configuration
  routes/
    authRoutes.js      # Authentication endpoints
    resourceRoutes.js  # Resource sharing endpoints
    requestRoutes.js   # Borrowing request endpoints
    problemRoutes.js   # Community problem endpoints
  middleware/
    auth.js            # Login protection
    jsonStorage.js     # JSON file reads and atomic updates
  data/
    users.json
    resources.json
    requests.json
    problems.json
    notifications.json
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### Installation

```bash
git clone https://github.com/omsai2k7-wq/SharedRoots.git
cd SharedRoots/backend
npm install
```

### Run the Application

```bash
npm start
```

Open http://localhost:3000.

For development with automatic restart:

```bash
npm run dev
```

Check the server health endpoint:

```text
GET http://localhost:3000/api/health
```

## Configuration

Set an environment variable for the Express session secret in production:

```bash
SESSION_SECRET=your-long-random-secret PORT=3000 npm start
```

The server uses port `3000` by default. Data is stored in `backend/data/*.json`, so no external database is required.

## API Overview

| Endpoint | Description |
|---|---|
| `POST /api/auth/register` | Register a member |
| `POST /api/auth/login` | Start a session |
| `POST /api/auth/logout` | End a session |
| `GET /api/auth/me` | Get the current member |
| `GET /api/resources` | List resources |
| `POST /api/resources` | Share a resource |
| `GET /api/requests` | List sent and received requests |
| `POST /api/requests` | Request a resource |
| `PATCH /api/requests/:id/status` | Update request status |
| `GET /api/problems` | List problem reports |
| `POST /api/problems` | Submit a problem report |
| `PATCH /api/problems/:id/status` | Resolve or reopen a report |

## Development Notes

- All API routes except authentication registration and login require an active session.
- Passwords are hashed with bcrypt before they are stored.
- JSON writes are queued and saved through temporary files to reduce write conflicts.
- The Express server also serves the complete frontend from `frontend/`.
- Session cookies use HTTP-only, same-site lax behavior and expire after two hours.
