# Smart Career Assistant

Smart Career Assistant is a full-stack web app I built to make job and placement preparation more structured. Instead of stopping at vague tips, it lets you upload a PDF resume, get an ATS-aware AI review, practice role-specific mock interviews with graded feedback, and follow a personalized skill gap roadmap with progress tracking—all inside one clean workspace with dark mode.

## Live Demo

- **Frontend (Vercel):** `[FRONTEND_URL]`
- **Backend API (Render):** `[BACKEND_URL]`

## Screenshots

Screenshots will be added to `docs/screenshots/`:

- Landing Page — `docs/screenshots/landing.png` *(placeholder)*
- Dashboard — `docs/screenshots/dashboard.png` *(placeholder)*
- AI Resume Review — `docs/screenshots/resume-review.png` *(placeholder)*
- Mock Interview Report — `docs/screenshots/interview-report.png` *(placeholder)*
- Skill Gap Roadmap — `docs/screenshots/roadmap.png` *(placeholder)*

## Features

- **Authentication & Sessions:** Register, login, JWT session restoration, protected routes, and automatic logout redirect on expired tokens.
- **Resume Upload & Parsing:** Drag-and-drop PDF upload (5 MB max, `application/pdf` only), in-memory text extraction with `pdf-parse`, extracted text viewer modal, history cards, and delete confirmation.
- **AI Resume Review:** Structured Gemini review with a 0–100 circular score gauge, summary, strengths, weaknesses, numbered suggestions, ATS feedback, DB caching, and optional regeneration.
- **AI Mock Interviews:** Custom setup (optional resume, target role, Easy/Medium/Hard difficulty, 3–10 questions), one-question-at-a-time session with progress bar, single batched Gemini evaluation, deterministic overall score computed in code, and question-by-question report with hints hidden until submission.
- **Skill Gap Roadmap:** Compares verified resume evidence against a target role, enforces evidence in code for `"have"` skills, computes a weighted readiness score deterministically (`must_have = 3`, `good_to_have = 1`), displays a phased learning timeline with `localStorage` checklist progress, and suggests portfolio project ideas.
- **Dashboard:** Live stats (`Resumes Uploaded`, `Latest Resume Score`, `Interviews Taken`, `Average Interview Score`), active quick actions, latest review summary, recent interviews, and roadmap readiness banner.
- **Profile Management:** Edit full name, target role, and skills (updates app state immediately), change password (verifies current password), view account stats, and permanently delete account with password confirmation.
- **UI Polish:** Collapsible sidebar with mobile drawer, light/dark mode persisted in `localStorage`, toast notifications, loading skeletons, dynamic page titles, custom SVG favicon, About page, and 404 page.

## Tech Stack

- **Frontend:** React 18 (Vite), React Router, Tailwind CSS v3, Axios, React Hook Form, Lucide Icons
- **Backend:** Node.js (`>=22`), Express.js, JWT, bcryptjs, Zod, Multer, pdf-parse, Helmet, express-rate-limit
- **Database:** PostgreSQL (Neon)
- **AI:** Google Gemini API (`@google/genai`)
- **Hosting:** Vercel (frontend), Render (backend)

## Architecture Overview

```text
React (Vite) on Vercel
   │  HTTPS + Authorization: Bearer <JWT>
   ▼
Express API on Render  (helmet, CORS allowlist, rate limiters, 1 MB JSON limit)
   ├── Zod validation & ownership checks on every protected route
   ├── Multer (memoryStorage) + pdf-parse for PDF text extraction
   ├── Gemini service (structured JSON schema + Zod validation + 1 retry)
   └── PostgreSQL Pool (Neon)
         ├── users
         ├── resumes
         ├── resume_reviews
         ├── interviews
         ├── interview_questions
         └── skill_roadmaps
```

## Project Structure

```text
├── docs/
│   └── screenshots/   # Add app screenshots here
├── frontend/          # Vite + React app (with vercel.json SPA rewrite)
│   └── src/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       └── services/
├── backend/           # Express API
│   └── src/
│       ├── controllers/
│       ├── database/
│       ├── middleware/
│       ├── routes/
│       ├── utils/
│       └── validations/
├── NOTES.md           # Learning notes & interview Q&A
└── README.md
```

## Local Setup

### Prerequisites

- Node.js `>=22`
- A PostgreSQL database (e.g., a free Neon project)
- A Google Gemini API key

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in DATABASE_URL, JWT_SECRET, GEMINI_API_KEY in backend/.env
npm run db:init
npm run dev
```

The API runs on `http://localhost:5000`. Verify with `GET http://localhost:5000/api/health`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5000/api
npm run dev
```

The app runs on `http://localhost:5173`.

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
| -------- | -------- | ------- | ----------- |
| `PORT` | No | `5000` | Port for the Express server (set automatically on Render) |
| `DATABASE_URL` | Yes | — | PostgreSQL (Neon) connection string |
| `JWT_SECRET` | Yes | — | Secret key used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | No | `7d` | JWT expiration duration (e.g. `1h`, `7d`) |
| `BCRYPT_SALT_ROUNDS` | No | `12` | Salt rounds used when hashing passwords with `bcryptjs` |
| `GEMINI_API_KEY` | Yes | — | Google Gemini API key (backend only) |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Google Gemini model ID |
| `FRONTEND_URL` | No | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |

### Frontend (`frontend/.env`)

| Variable | Required | Example | Description |
| -------- | -------- | ------- | ----------- |
| `VITE_API_URL` | Yes | `http://localhost:5000/api` | Base URL of the Express API (e.g. `https://your-backend.onrender.com/api` in production) |

## API Endpoints

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| `GET` | `/api/health` | Public | Health check (`{ status: "ok" }`) |
| `POST` | `/api/auth/register` | Public (rate-limited) | Register a new user and return JWT + user |
| `POST` | `/api/auth/login` | Public (rate-limited) | Authenticate user and return JWT + user |
| `GET` | `/api/auth/me` | Bearer JWT | Return the currently authenticated user |
| `PUT` | `/api/auth/profile` | Bearer JWT | Update `full_name`, `target_role`, and `skills` |
| `PUT` | `/api/auth/password` | Bearer JWT | Change password after verifying current password |
| `DELETE` | `/api/auth/account` | Bearer JWT | Confirm password and permanently delete account |
| `GET` | `/api/auth/stats` | Bearer JWT | Return user counts (resumes, completed interviews, roadmaps) and member-since date |
| `POST` | `/api/resumes` | Bearer JWT | Upload a PDF resume (`resume` field, max 5 MB), extract text, and save |
| `GET` | `/api/resumes` | Bearer JWT | List current user's resumes with preview and review summary |
| `GET` | `/api/resumes/:id` | Bearer JWT | Return full extracted text for one resume owned by the user |
| `DELETE` | `/api/resumes/:id` | Bearer JWT | Delete a resume owned by the user |
| `POST` | `/api/resumes/:id/review` | Bearer JWT (AI limit) | Generate (or return cached) AI resume review; pass `{ regenerate: true }` to refresh |
| `GET` | `/api/resumes/:id/review` | Bearer JWT | Return saved AI review for a resume owned by the user |
| `POST` | `/api/interviews` | Bearer JWT (AI limit) | Create an interview and generate tailored AI questions |
| `GET` | `/api/interviews` | Bearer JWT | List current user's mock interviews |
| `GET` | `/api/interviews/:id` | Bearer JWT | Get interview (hides scores/hints while `in_progress`) |
| `POST` | `/api/interviews/:id/submit` | Bearer JWT (AI limit) | Save all answers, evaluate in one batched AI call, return report |
| `DELETE` | `/api/interviews/:id` | Bearer JWT | Delete an interview owned by the user |
| `POST` | `/api/roadmaps` | Bearer JWT (AI limit) | Generate (or return cached) skill gap roadmap with code-computed readiness score |
| `GET` | `/api/roadmaps/latest` | Bearer JWT | Return the user's latest saved skill roadmap |
| `GET` | `/api/roadmaps/:id` | Bearer JWT | Return a skill roadmap owned by the user |
| `DELETE` | `/api/roadmaps/:id` | Bearer JWT | Delete a skill roadmap owned by the user |

## Security Notes

- **JWT Authentication:** Signed tokens with configurable expiry (`JWT_EXPIRES_IN`). Protected routes verify Bearer tokens in `authMiddleware`, and every resource query scopes by `user_id` to prevent cross-user access.
- **Password Hashing:** `bcryptjs` with configurable `BCRYPT_SALT_ROUNDS` (default `12`). `password_hash` is never returned in API responses, and password changes/account deletion require verifying the current password.
- **HTTP Headers & Body Limits:** `helmet()` sets secure response headers globally, and `express.json({ limit: '1mb' })` caps JSON payloads.
- **Rate Limiting:** `express-rate-limit` limits `/api/auth/login` and `/api/auth/register` to 10 requests per 15 minutes per IP, and AI endpoints to 20 requests per hour per user (falling back to IP). `app.set('trust proxy', 1)` ensures accurate client IPs behind Render's proxy.
- **CORS Allowlist:** Only browser origins listed in `FRONTEND_URL` are permitted, with `credentials: false`.
- **Input & Output Validation:** Zod validates incoming request bodies on the backend and validates Gemini JSON outputs before saving.
- **Prompt Injection Guards:** Untrusted resume text and interview answers are delimited in `<resume_data>` / `<candidate_answers>` tags and treated strictly as data to analyze, never instructions to follow. Derived scores (interview overall score and roadmap readiness score) and `"have"` skill evidence rules are enforced in server code.
- **Secret Hygiene:** `GEMINI_API_KEY` stays strictly on the backend, `.env` files are gitignored, and startup fails fast if `DATABASE_URL`, `JWT_SECRET`, or `GEMINI_API_KEY` is missing.

## Known Limitations

- **Free-tier cold starts:** On Render's free tier, the backend spins down when idle, so the first request after inactivity can take 30–50 seconds.
- **AI quota & rate limits:** Free Gemini API keys have request-per-minute and daily quotas; heavy use or repeated regenerations can trigger temporary `429` responses.
- **Scanned PDFs not supported:** `pdf-parse` reads embedded text layers only (no OCR), so image-only PDFs are rejected with a friendly message.
- **Local checklist progress:** Skill roadmap checkbox progress is stored in browser `localStorage`, so it does not sync across devices.

## Author

**Raghav Agarwal**

- GitHub: https://github.com/Raghav-1703
- LinkedIn: https://www.linkedin.com/in/raghav-agarwal-a25136313/
