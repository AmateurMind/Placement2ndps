# Campus Internship & Placement Portal (Prototype)

A role-based prototype using React + Tailwind (frontend) and Node.js + Express (backend). Data is served from JSON files in-memory to simulate workflows.

Roles supported:
- Student: view profile, see recommended internships, apply, track status, download certificate.
- Mentor: approve/reject applications, schedule interviews.
- Admin/Placement Cell: post internships, view all applications, analytics (unplaced, total apps, upcoming interviews), mark offers.
- Recruiter: view eligible students for a posting.

## Prerequisites
- Node.js >= 18

## Setup

1) Install dependencies (from project root):

- Backend
  - cd server
  - npm install
  - copy .env.example to .env (optional; defaults are fine)

- Frontend
  - cd client
  - npm install
  - copy .env.example to .env and ensure VITE_API_URL points to backend (default http://localhost:5000)

## Run locally
- Terminal 1 (backend):
  - cd server
  - npm run dev
  - Server at http://localhost:5000

- Terminal 2 (frontend):
  - cd client
  - npm run dev
  - App at http://localhost:5173

## Usage notes
- This prototype uses headers for role simulation:
  - x-role: student | mentor | admin | recruiter
  - x-user-id: for role=student (student id) or role=mentor (optional)
- The frontend automatically sets these headers via a simple context.
- Data is loaded from JSON files in server/src/data. Mutations are persisted back to JSON for demo convenience.

## API Overview (selected)
- GET /api/health
- Students:
  - GET /api/students (role: admin/mentor/recruiter/student)
  - GET /api/students/:id (role: admin/mentor/recruiter/student)
  - POST /api/students (role: admin)
  - PUT /api/students/:id (role: admin/student)
- Mentors:
  - GET /api/mentors
- Internships:
  - GET /api/internships
  - POST /api/internships (role: admin)
  - PUT /api/internships/:id (role: admin)
  - DELETE /api/internships/:id (role: admin)
- Applications:
  - GET /api/applications (role: admin/mentor/student/recruiter)
  - GET /api/applications/enriched (role: admin/mentor/student/recruiter)
  - POST /api/applications (role: student)
  - PUT /api/applications/:id (role: admin/mentor/student)
  - POST /api/applications/:id/approve (role: mentor/admin)
  - POST /api/applications/:id/reject (role: mentor/admin)
  - POST /api/applications/:id/schedule (role: mentor/admin)
  - POST /api/applications/:id/offer (role: admin/recruiter)
- Feedback & Certificates:
  - GET /api/feedback/:studentId/:internshipId (role: admin/mentor/student)
  - POST /api/feedback/:studentId/:internshipId (role: mentor/admin)
  - GET /api/certificates/:studentId/:internshipId (role: admin/mentor/student) — returns PDF
- Matching & Analytics:
  - GET /api/match/:studentId (role: admin/mentor/student)
  - GET /api/analytics (role: admin)
  - GET /api/recruiters/eligible?internshipId= (role: recruiter/admin)

## Deployment
- Frontend (Vercel): build command `npm run build` in `client`, output `dist`.
- Backend (Render/Railway): run command `node src/index.js` in `server`. Configure env:
  - PORT (e.g., 5000)
  - CORS_ORIGIN (your frontend domain)
- Backend can also be deployed as serverless with Vercel Functions by adapting Express, but this demo targets a simple Node server instance.

## Notes
- This is a prototype with dummy auth and simplified access control via headers. Replace with real auth/jwt for production.
- Database integration (MongoDB/Postgres) can replace JSON files later. Data shape is already structured for that migration.
