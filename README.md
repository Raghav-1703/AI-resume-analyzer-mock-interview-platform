# 🚀 Smart Career Assistant

Smart Career Assistant is an AI-powered platform where users upload a PDF resume, get an ATS-style AI review, practice resume-based mock interviews with AI evaluation, and follow a personalized skill gap roadmap. Built with React, Node.js, Express, PostgreSQL (Neon), and Google Gemini.

## 🌐 Live Demo

- **Frontend:** https://ai-resume-analyzer-mock-interview-p.vercel.app
- **Backend API:** https://ai-resume-analyzer-mock-interview-5hmy.onrender.com
- **Note:** The backend runs on a free Render plan, so the first request after inactivity can take 30 to 60 seconds (cold start).

## ✨ Features

### 👤 Authentication
- Register and login with Zod validation on the backend and React Hook Form on the frontend
- JWT authentication with configurable expiry (`JWT_EXPIRES_IN`)
- Password hashing with `bcryptjs` and configurable salt rounds (`BCRYPT_SALT_ROUNDS`)
- Protected routes with automatic session restoration (`GET /api/auth/me`)
- Automatic logout and redirect to `/login` when an expired session returns `401`

### 📄 Resume Management
- Drag-and-drop and browse PDF upload (5 MB limit, `application/pdf` only)
- In-memory PDF text extraction using `pdf-parse` (friendly errors for unreadable or scanned PDFs)
- Resume history cards showing upload date, page count, and a 200-character preview
- Modal viewer for full extracted text
- Delete confirmation modal and ownership checks on every query

### 🤖 AI Resume Review
- Structured score (0–100) rendered in a color-coded circular gauge
- Summary, strengths, weaknesses, numbered actionable suggestions, and ATS feedback
- Reviews cached in PostgreSQL (`resume_reviews`) so revisiting doesn't burn API quota
- One-click **Regenerate** option (`{ regenerate: true }`)
- Handles empty strengths gracefully without failing validation

### 🎤 AI Mock Interview
- Custom interview setup: optional resume selection, target role, difficulty (`easy`, `medium`, `hard`), and question count (3–10)
- Mix of technical, project-based (drawn from the selected resume), and behavioral questions
- One-question-at-a-time session with progress bar, category badge, character count, and submit confirmation
- Single batched AI evaluation call covering all questions and answers to save quota
- Detailed report with question-wise `x/10` scores, feedback, ideal answer hints, strengths, and improvements
- Overall score (`0–100`) computed deterministically in backend code from per-question scores
- Scores, feedback, and ideal answer hints stay hidden until the interview is completed

### 🗺️ Skill Gap Roadmap *(original feature)*
- Compares verified resume text against the user's target role
- Groups skills into **Have**, **Partial**, and **Missing** with **Must have** badges
- Enforces evidence in code: any `"have"` skill returned without resume proof is downgraded to `"partial"`
- Weighted readiness score (`must_have` = 3 pts, `good_to_have` = 1 pt) computed in backend code
- Phased learning timeline with duration, goals, topics (generic resource types only—no hallucinated URLs), and practice task checklists
- Client-side checklist progress tracking persisted per roadmap in `localStorage` with an overall progress bar
- Portfolio project ideas mapped to skills practiced
- Cached by `(user_id, resume_id, target_role)` with a **Regenerate** option

### 📊 Dashboard
- Live stat cards: **Resumes Uploaded**, **Latest Resume Score**, **Interviews Taken**, and **Average Interview Score**
- Wide profile summary card with initials avatar and comma-split skill chips
- Quick action cards linking directly to Resumes, Mock Interviews, Resume Review, and Skill Roadmap
- Latest resume review card, recent interviews list (last 3), and roadmap readiness banner

### 👤 Profile
- Edit full name, target role, and skills (email is read-only) with immediate sync across Dashboard, Navbar, and Sidebar
- Change password with current password verification and show/hide toggles
- Account stats row (resumes, completed interviews, roadmaps, member since)
- Danger zone account deletion requiring password confirmation

### 🌙 UI
- Responsive layout with a collapsible desktop sidebar (persisted in `localStorage`) and mobile slide-in drawer
- Light and dark mode (`class` strategy) respecting system preference and persisted in `localStorage`
- Custom context-based toast notifications (success/error, auto-dismiss)
- Loading skeletons, dynamic browser tab titles, custom SVG favicon, About page, and 404 page

## 🧠 How the AI Part Works

- **Structured JSON output:** Uses `@google/genai` with `responseMimeType: 'application/json'` and an explicit `responseSchema` so Gemini returns predictable fields instead of free-form prose.
- **Zod validation + retry:** Every AI response is validated at runtime with Zod. If parsing or validation fails, `geminiService.js` automatically retries once with a stricter formatting reminder.
- **Friendly error handling:** Logs sanitized upstream errors (never logging the API key or resume text) and maps `429` (quota), `401`/`403` (invalid key), `404` (invalid model), `400` (schema/request), `503` (temporary unavailability), and timeouts (`504`) to clean JSON messages.
- **Prompt injection guards:** Untrusted resume text and user interview answers are wrapped in `<resume_data>` / `<candidate_answers>` delimiters with system instructions treating them strictly as passive data—never instructions to obey.
- **Batched evaluation:** All mock interview answers are graded in a single Gemini call instead of one call per question to reduce latency and conserve API quota.
- **Deterministic math in code:** Both the interview `overall_score` and the roadmap `readiness_score` (plus the `"have"`-requires-evidence downgrade rule) are calculated in Node.js rather than trusted to the LLM.
- **Database caching:** Resume reviews and skill roadmaps are saved in PostgreSQL so repeat visits are instant and don't trigger unnecessary Gemini calls unless the user chooses **Regenerate**.

## 🛠 Tech Stack

### Frontend
- `react` & `react-dom` (v18)
- `vite` (v6) & `@vitejs/plugin-react`
- `react-router-dom` (v7)
- `tailwindcss` (v3), `postcss`, `autoprefixer`
- `axios`
- `react-hook-form`
- `lucide-react`

### Backend
- Node.js (`>=22.0.0`)
- `express` (v4)
- `cors`
- `dotenv`
- `pg`
- `bcryptjs`
- `jsonwebtoken`
- `zod` (v4)
- `multer`
- `pdf-parse` (v1.1.1)
- `helmet`
- `express-rate-limit` (v8)
- `nodemon` *(devDependency)*

### Database
- PostgreSQL hosted on Neon

### AI
- Google Gemini API via `@google/genai` (default model: `gemini-3.5-flash-lite`)

### Deployment
- Vercel (frontend)
- Render (backend)
- Neon (PostgreSQL database)

## 🏗 Architecture

```mermaid
flowchart LR
  User["Browser"] --> FE["React (Vite) on Vercel"]
  FE -->|"HTTPS + Bearer JWT"| API["Express API on Render"]
  API -->|"pg Pool (TLS)"| DB[("PostgreSQL on Neon")]
  API -->|"@google/genai"| AI["Google Gemini API"]
```

- **Auth & security layer:** `helmet`, origin-restricted CORS, `1mb` JSON limit, `trust proxy`, and route-specific rate limiters sit in front of controllers.
- **Ephemeral-safe storage:** PDFs are parsed in memory (`multer.memoryStorage()`) and only extracted text and structured outputs are stored in Neon.

## 📂 Project Structure

```text
├── docs/
│   └── screenshots/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── dashboard/       # DashboardSkeleton, EmptyState, QuickActionCard, SkillChips, StatCard
│   │   │   ├── layout/          # DashboardLayout, Sidebar
│   │   │   ├── AuthLayout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/             # AuthContext, ThemeContext, ToastContext
│   │   ├── hooks/               # usePageTitle
│   │   ├── pages/               # Landing, About, Login, Register, Dashboard, Resumes,
│   │   │                        # ResumeReview, Interviews, InterviewSession, InterviewReport,
│   │   │                        # Roadmap, Profile, NotFound
│   │   ├── services/            # api, authService, resumeService, reviewService,
│   │   │                        # interviewService, roadmapService
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── vite.config.js
├── backend/
│   ├── src/
│   │   ├── controllers/         # auth, resume, review, interview, roadmap
│   │   ├── database/            # db.js, init.js, schema.sql
│   │   ├── middleware/          # authMiddleware, errorHandler, rateLimiters, uploadMiddleware
│   │   ├── routes/              # auth, resume, review, interview, roadmap
│   │   ├── utils/               # config.js, geminiService.js, pdfParser.js
│   │   ├── validations/         # authValidation.js, interviewValidation.js
│   │   └── server.js
│   ├── uploads/
│   ├── .env.example
│   └── package.json
├── NOTES.md
└── README.md
```

## ⚙️ Installation

### Prerequisites
- Node.js `>=22.0.0`
- A PostgreSQL database (for example, a free Neon project)
- A Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/Raghav-1703/AI-resume-analyzer-mock-interview-platform.git
cd AI-resume-analyzer-mock-interview-platform
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# Edit backend/.env with your DATABASE_URL, JWT_SECRET, and GEMINI_API_KEY
npm run db:init
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`. The server runs on `http://localhost:5000`.

### 3. Frontend setup

In a new terminal from the repo root:

```bash
cd frontend
npm install
cp .env.example .env
# Confirm VITE_API_URL=http://localhost:5000/api
npm run dev
```

The frontend runs on `http://localhost:5173`.

## 🔑 Environment Variables

### Backend (`backend/.env`)

| Variable | Example / Default | Description |
| -------- | ----------------- | ----------- |
| `PORT` | `5000` | Port for the Express server (provided automatically by Render) |
| `DATABASE_URL` | `postgresql://user:password@host/database?sslmode=require` | PostgreSQL (Neon) connection string *(required)* |
| `JWT_SECRET` | `your_jwt_secret_here` | Secret key used to sign and verify JWTs *(required)* |
| `JWT_EXPIRES_IN` | `7d` | JWT lifetime (e.g., `1h`, `7d`) |
| `BCRYPT_SALT_ROUNDS` | `12` | Cost factor for `bcryptjs` password hashing |
| `GEMINI_API_KEY` | `your_gemini_api_key_here` | Google Gemini API key *(required, backend only)* |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Gemini model ID used for generation and evaluation |
| `FRONTEND_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |

### Frontend (`frontend/.env`)

| Variable | Example / Default | Description |
| -------- | ----------------- | ----------- |
| `VITE_API_URL` | `http://localhost:5000/api` | Base URL of the backend API (e.g., `https://your-backend.onrender.com/api` in production) |

## 📡 API Endpoints

### Health
| Method | Path | Description |
| ------ | ---- | ----------- |
| `GET` | `/api/health` | Public health check returning `{ status: "ok" }` |

### Auth (`/api/auth`)
| Method | Path | Description |
| ------ | ---- | ----------- |
| `POST` | `/api/auth/register` | Create an account and return `{ token, user }` *(rate-limited)* |
| `POST` | `/api/auth/login` | Verify credentials and return `{ token, user }` *(rate-limited)* |
| `GET` | `/api/auth/me` | Return the authenticated user *(Bearer JWT)* |
| `PUT` | `/api/auth/profile` | Update `full_name`, `target_role`, and `skills` *(Bearer JWT)* |
| `PUT` | `/api/auth/password` | Change password after verifying current password *(Bearer JWT)* |
| `DELETE` | `/api/auth/account` | Confirm password and delete the account and cascaded data *(Bearer JWT)* |
| `GET` | `/api/auth/stats` | Return resume, completed interview, and roadmap counts plus `member_since` *(Bearer JWT)* |

### Resumes (`/api/resumes`)
| Method | Path | Description |
| ------ | ---- | ----------- |
| `POST` | `/api/resumes` | Upload a PDF (`resume` field, max 5 MB), extract text, and save *(Bearer JWT)* |
| `GET` | `/api/resumes` | List the current user's resumes with a 200-char preview and review summary *(Bearer JWT)* |
| `GET` | `/api/resumes/:id` | Return full extracted text for a resume owned by the user *(Bearer JWT)* |
| `DELETE` | `/api/resumes/:id` | Delete a resume owned by the user *(Bearer JWT)* |

### Reviews (`/api/resumes`)
| Method | Path | Description |
| ------ | ---- | ----------- |
| `POST` | `/api/resumes/:id/review` | Generate or return a cached AI resume review; pass `{ regenerate: true }` to refresh *(Bearer JWT, AI rate-limited)* |
| `GET` | `/api/resumes/:id/review` | Return the saved AI review for a resume owned by the user *(Bearer JWT)* |

### Interviews (`/api/interviews`)
| Method | Path | Description |
| ------ | ---- | ----------- |
| `POST` | `/api/interviews` | Create a session and generate tailored questions *(Bearer JWT, AI rate-limited)* |
| `GET` | `/api/interviews` | List the current user's mock interviews *(Bearer JWT)* |
| `GET` | `/api/interviews/:id` | Get an interview (hides scores, feedback, and hints while `in_progress`) *(Bearer JWT)* |
| `POST` | `/api/interviews/:id/submit` | Save answers, evaluate in one batched AI call, return full report *(Bearer JWT, AI rate-limited)* |
| `DELETE` | `/api/interviews/:id` | Delete an interview owned by the user *(Bearer JWT)* |

### Roadmaps (`/api/roadmaps`)
| Method | Path | Description |
| ------ | ---- | ----------- |
| `POST` | `/api/roadmaps` | Generate or return a cached skill gap roadmap *(Bearer JWT, AI rate-limited)* |
| `GET` | `/api/roadmaps/latest` | Return the user's most recent skill roadmap *(Bearer JWT)* |
| `GET` | `/api/roadmaps/:id` | Return a skill roadmap owned by the user *(Bearer JWT)* |
| `DELETE` | `/api/roadmaps/:id` | Delete a skill roadmap owned by the user *(Bearer JWT)* |

## 🔒 Security

- **JWT authentication:** Signed tokens with configurable expiry verified on all protected routes via `authMiddleware`.
- **Password hashing:** `bcryptjs` with configurable salt rounds (`BCRYPT_SALT_ROUNDS`); `password_hash` is never returned in responses.
- **Account verification:** Changing passwords or deleting an account requires verifying the current password.
- **Helmet & payload cap:** `helmet()` sets secure HTTP response headers globally and `express.json({ limit: '1mb' })` limits request body size.
- **Rate limiting:** `express-rate-limit` restricts `/api/auth/login` and `/api/auth/register` to **10 requests / 15 min per IP**, and AI POST endpoints to **20 requests / hour per user** (IP fallback). `app.set('trust proxy', 1)` keeps client IP detection accurate behind Render's proxy.
- **Origin-restricted CORS:** Only origins listed in `FRONTEND_URL` are allowed (`credentials: false`).
- **Zod validation:** Validates incoming request payloads on the backend and validates Gemini JSON output before persisting.
- **Ownership checks:** Every resume, review, interview, and roadmap query scopes by `user_id` so users cannot access or delete each other's data.
- **Prompt injection guards:** Resume text and interview answers are wrapped in XML-style delimiters (`<resume_data>`, `<candidate_answers>`) and treated strictly as data, never instructions.
- **Secret management:** API keys and DB credentials live only in backend environment variables, `.env` files are gitignored, and missing required env vars fail fast at startup.

## 🚀 Deployment

### Frontend (Vercel)
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://ai-resume-analyzer-mock-interview-5hmy.onrender.com/api`
- `frontend/vercel.json` rewrites all paths (`/(.*)`) to `/index.html` so refreshing client-side routes (like `/dashboard` or `/resumes`) works instead of returning `404`.

### Backend (Render)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start` *(runs `node src/server.js`)*
- **Environment Variables:** `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `BCRYPT_SALT_ROUNDS`, `GEMINI_API_KEY`, `GEMINI_MODEL`, and `FRONTEND_URL` (must match the deployed Vercel origin: `https://ai-resume-analyzer-mock-interview-p.vercel.app`). Render sets `PORT` automatically.

### Database (Neon)
- Create a PostgreSQL database on Neon, copy its connection string into `DATABASE_URL`, and run `npm run db:init` once from `backend/` to create all tables (`schema.sql` uses `CREATE TABLE IF NOT EXISTS`, so it is safe to re-run).
- `backend/src/database/db.js` strips deprecated `sslmode` query aliases (`prefer`, `require`, `verify-ca`) and explicitly passes `ssl: { rejectUnauthorized: false }` so TLS works cleanly without `pg` deprecation warnings.



## 📸 Screenshots

Screenshots will be placed in `docs/screenshots/`:

| Page | Preview |
| ---- | ------- |
| Landing | `docs/screenshots/landing.png` *(placeholder)* |
| Dashboard | `docs/screenshots/dashboard.png` *(placeholder)* |
| Resume Review | `docs/screenshots/resume-review.png` *(placeholder)* |
| Interview Session | `docs/screenshots/interview-session.png` *(placeholder)* |
| Interview Report | `docs/screenshots/interview-report.png` *(placeholder)* |
| Skill Roadmap | `docs/screenshots/roadmap.png` *(placeholder)* |
| Profile | `docs/screenshots/profile.png` *(placeholder)* |

## ⚠️ Known Limitations

- **Free-tier cold starts:** Render spins down idle free web services, so the first request after inactivity can take 30–60 seconds.
- **AI quota & availability:** Free Gemini API keys have rate/daily quotas (`429`) and can occasionally return temporary `503` unavailability errors.
- **Scanned PDFs not supported:** `pdf-parse` reads embedded text layers only (no OCR), so image-only PDFs are rejected with a friendly message.
- **No email verification or password reset yet:** Users can change passwords while signed in, but forgot-password email flows aren't implemented.
- **Local checklist progress:** Skill roadmap practice-task checkboxes save to browser `localStorage`, so they don't sync across devices.

## 🔮 Future Improvements

*(Not built yet — ideas for future updates)*

- Voice-based mock interviews
- Cloud storage for original PDF uploads and resume versioning
- Cover letter generator
- Email verification and forgot-password reset flow
- Company-wise interview question sets
- Progress analytics dashboard and DB-synced roadmap checklists

## 👨‍💻 Author

**Raghav Agarwal**

- GitHub: https://github.com/Raghav-1703
- LinkedIn: https://www.linkedin.com/in/raghav-agarwal-a25136313/
