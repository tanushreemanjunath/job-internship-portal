# Job & Internship Portal (MERN + DevOps)

A starter project for a college DevOps project. It includes student, recruiter and admin roles; job postings; applications; PDF resume uploads; Docker Compose; Jenkins; SonarQube configuration; OWASP ZAP baseline scan; Kubernetes manifests; and Prometheus/Grafana provisioning.

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB
- Authentication: JWT + bcrypt
- Uploads: Multer (PDF only, 2 MB limit)
- DevOps: GitHub, Jenkins, Docker, SonarQube, OWASP ZAP, Kubernetes, Prometheus and Grafana

## Requirements
Install:
1. Git
2. Visual Studio Code
3. Node.js LTS (includes npm)
4. Docker Desktop (enable the WSL 2 backend on Windows)
5. A GitHub account
6. Later, for the full pipeline: Jenkins, SonarQube, OWASP ZAP, kubectl and Minikube or Docker Desktop Kubernetes.

You can develop and run the website first without installing Jenkins, SonarQube, ZAP or Kubernetes.

## Run locally (Windows PowerShell)
1. Extract the ZIP and open this folder in VS Code.
2. Open a terminal in VS Code.
3. Copy `.env.example` to `.env` in the `server` folder:
   `Copy-Item server/.env.example server/.env`
4. Edit `server/.env` and set a long random JWT secret.
5. Start Docker Desktop.
6. From the project root run:
   `docker compose up --build`
7. Open:
   - Frontend: http://localhost:5173
   - API health: http://localhost:5000/api/health
   - MongoDB: localhost:27017

Stop:
`docker compose down`

Remove database data too (destructive):
`docker compose down -v`

## Demo accounts
Register accounts through the UI. For the admin role, set `ALLOW_ADMIN_REGISTRATION=true` only for a local classroom demo, register an admin, then set it back to `false` and restart. **Never allow public admin registration in a real deployment.**
Recruiters and students can self-register. In a production system, recruiter verification and admin provisioning should be added.

## Run without Docker (optional)
1. Install Node.js LTS.
2. Start MongoDB locally or use a trusted MongoDB service.
3. In `server`, copy `.env.example` to `.env`, set `MONGO_URI`, then run `npm install` and `npm run dev`.
4. In `client`, run `npm install` and `npm run dev`.

## Main API routes
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/jobs`
- `POST /api/jobs` (recruiter/admin)
- `DELETE /api/jobs/:id` (owner/admin)
- `POST /api/applications/:jobId` (student; multipart field `resume`)
- `GET /api/applications/mine` (student)
- `GET /api/applications/job/:jobId` (recruiter/admin)
- `PATCH /api/applications/:id/status` (recruiter/admin)
- `GET /api/admin/stats` (admin)
- `GET /api/health`

## Suggested implementation milestones
1. Run the app locally and create student/recruiter accounts.
2. Create a job as a recruiter and apply as a student with a PDF resume.
3. Push the project to GitHub.
4. Configure Jenkins credentials and run the Jenkinsfile.
5. Connect SonarQube and review the quality report.
6. Run OWASP ZAP baseline scan against the running site.
7. Deploy to Kubernetes (edit image names first).
8. Add Prometheus/Grafana monitoring and demonstrate dashboards.

## Important production hardening
This is an educational starter, not a production-ready hiring platform. Before real use, add email verification, password reset, recruiter/company verification, audit logs, rate limiting, CSRF strategy if using cookies, malware scanning for uploads, private object storage, HTTPS, backups, retention policies, stronger admin provisioning, secrets management, and comprehensive tests. Do not expose MongoDB or admin registration publicly.
