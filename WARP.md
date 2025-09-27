# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

Project overview
- Prototype campus internship/placement portal
- Frontend: React + Vite + Tailwind in client/
- Backend: Node.js + Express in server/ with JSON files as a simple data store

Required environment
- Node.js >= 18
- Local ports used: backend 5000 (default), frontend 5173 (Vite)
- Env files:
  - server/.env (optional): PORT, CORS_ORIGIN
  - client/.env: VITE_API_URL (default http://localhost:5000)

Setup
- Install dependencies
  ```bash path=null start=null
  # backend
  cd server
  npm install

  # frontend
  cd ../client
  npm install
  ```
- Create env files from examples if needed
  ```bash path=null start=null
  # backend (optional)
  cd server
  cp .env.example .env

  # frontend (ensure VITE_API_URL points to backend)
  cd ../client
  cp .env.example .env
  ```

Commonly used commands
- Run locally (two terminals)
  ```bash path=null start=null
  # terminal 1 - backend
  cd server
  npm run dev   # nodemon src/index.js -> http://localhost:5000

  # terminal 2 - frontend
  cd client
  npm run dev   # Vite dev server -> http://localhost:5173
  ```
- Build frontend
  ```bash path=null start=null
  cd client
  npm run build       # outputs dist/
  npm run preview     # preview the production build
  ```
- Start backend (prod-like)
  ```bash path=null start=null
  cd server
  npm start           # node src/index.js
  ```
- Format backend source (Prettier)
  ```bash path=null start=null
  cd server
  npm run format      # prettier --write "src/**/*.js"
  ```
- Tests
  - No test scripts are defined in client/package.json or server/package.json.

Architecture and flow
- High level
  - client/ is a Vite React SPA. Role-based views (student, mentor, admin, recruiter) are enforced in the UI and mirrored by backend role checks via headers.
  - server/ is an Express app with simple role middleware. Data lives in server/src/data/*.json. Writes update in-memory arrays and persist back to JSON for demo purposes.

- Client (client/)
  - Entry: index.html -> src/main.jsx -> src/App.jsx
  - Routing: react-router-dom; ProtectedRoute redirects to / when role is missing or unauthorized.
  - State/contexts:
    - src/context/AuthContext.jsx: stores role and user in localStorage; provides logout and setters.
    - src/context/ToastContext.jsx: lightweight toast system with success/error/info helpers.
  - API layer: src/services/api.js
    - Reads VITE_API_URL for backend base URL.
    - Attaches x-role and x-user-id headers from context.
    - Handles JSON and PDF responses (e.g., certificate download via window.open with blob URL).
  - UI structure:
    - src/components/ui/*: primitives (Card, Button, Badge, Modal, etc.)
    - src/components/layout/AppShell.jsx: layout wrapper that receives role-specific nav items.
    - src/dashboards/*: per-role dashboards. Example: StudentDashboard loads profile, internships, applications, and recommendations in parallel and supports applying and opening certificates.
  - Styling: TailwindCSS (tailwind.config.js, postcss.config.js, index.css).

- Server (server/)
  - Entry: src/index.js
  - Middleware: express.json(), CORS (origin from CORS_ORIGIN or '*').
  - Role model: roles = student|mentor|admin|recruiter. requireRole([...]) checks x-role and x-user-id headers; certain routes restrict students to their own data.
  - Data helpers: readJson/writeJson against src/data/*.json; in-memory arrays mutated on write and flushed to disk.
  - Endpoints (selected categories; see README for more detail):
    - Health: GET /api/health
    - Students: CRUD with role checks; students can only access/modify self.
    - Mentors: list
    - Internships: list + admin CRUD
    - Applications: list (self for student), create, update; mentor/admin approve/reject; schedule interview; offer
    - Feedback: get/set by mentor/admin; completion status tracked
    - Certificates: returns a generated PDF (pdfkit)
    - Matching: simple skills + department match for recommendations
    - Analytics: aggregates (unplacedCount, totalApplications, upcomingInterviews)
  - Config: PORT (default 5000), CORS_ORIGIN to restrict origins in non-dev.

Operational notes
- Headers drive authorization in this prototype. The frontend sets x-role and x-user-id via context; backend validates them per route.
- When deploying:
  - Frontend: build in client/ (dist/). Any static host (e.g., Vercel) works.
  - Backend: run node src/index.js in server/. Configure PORT and CORS_ORIGIN.

Cross-references
- README.md contains API route listings, setup, and deployment notes; the commands above mirror those instructions.
