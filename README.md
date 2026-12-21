# 🚀 Smart Career Assistant

A full-stack career prep app where you can upload a PDF resume, get an ATS-style AI review, practice resume-based mock interviews with AI feedback, and follow a personalized skill gap roadmap. Built with React, Node.js, Express, PostgreSQL (Neon), and Google Gemini.

## 🌐 Live Demo

- **Frontend:** https://ai-resume-analyzer-mock-interview-p.vercel.app
- **Backend:** https://ai-resume-analyzer-mock-interview-5hmy.onrender.com
- *Note: Hosted on a free Render plan, so the first request after inactivity can take 30–60 seconds (cold start).*

## ✨ Features

- **Authentication:** Register, login, JWT sessions with configurable expiry, `bcryptjs` password hashing, protected routes, and automatic logout on expired tokens (`401`).
- **Resume Management:** Upload PDF resumes (5 MB max), extract text in memory with `pdf-parse`, view history cards, open the full extracted text in a modal, and delete resumes.
- **AI Resume Review:** Structured Gemini review with a 0–100 score gauge, summary, strengths, weaknesses, numbered suggestions, and ATS feedback. Cached in PostgreSQL with a **Regenerate** option.
- **AI Mock Interview:** Choose an optional resume, target role, difficulty (`easy` / `medium` / `hard`), and 3–10 questions. Answer one question at a time, then submit for a single batched Gemini evaluation with per-question scores, feedback, and ideal answer hints (hidden until completion). Overall score is calculated in code.
- **Skill Gap Roadmap:** Compares resume text against your target role, groups skills into **Have** / **Partial** / **Missing** (downgrading `"have"` skills lacking resume proof to `"partial"` in code), computes a weighted readiness score in code, builds a phased study plan with `localStorage` checklists, and suggests portfolio project ideas.
- **Dashboard & Profile:** Live stats, quick actions, latest review, recent interviews, and roadmap readiness banner. Edit profile details, change password, view account stats, and delete your account with password confirmation.
- **UI & UX:** Responsive layout, collapsible sidebar with mobile drawer, dark mode, toast notifications, loading skeletons, dynamic page titles, About page, and 404 page.

## 🛠 Tech Stack

- **Frontend:** React 18 (Vite), React Router, Tailwind CSS, Axios, React Hook Form, Lucide Icons
- **Backend:** Node.js (`>=22`), Express, JWT, `bcryptjs`, Zod, Multer, `pdf-parse`, Helmet, `express-rate-limit`
- **Database:** PostgreSQL (Neon)
- **AI:** Google Gemini API (`@google/genai`, default model `gemini-3.5-flash-lite`)
- **Deployment:** Vercel (frontend), Render (backend)

## ⚙️ Installation

```bash
git clone https://github.com/Raghav-1703/AI-resume-analyzer-mock-interview-platform.git
cd AI-resume-analyzer-mock-interview-platform
```

**Backend** (runs on `http://localhost:5000`):

```bash
cd backend
npm install
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
# Add DATABASE_URL, JWT_SECRET, and GEMINI_API_KEY in backend/.env
npm run db:init
npm run dev
```

**Frontend** (runs on `http://localhost:5173`):

```bash
cd frontend
npm install
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
npm run dev
```

## 🔑 Environment Variables

**Backend (`backend/.env`)**

| Variable | Default / Example | Description |
| --- | --- | --- |
| `PORT` | `5000` | Server port (set automatically by Render) |
| `DATABASE_URL` | `postgresql://user:password@host/database?sslmode=require` | Neon PostgreSQL connection string *(required)* |
| `JWT_SECRET` | `your_jwt_secret_here` | Secret used to sign and verify JWTs *(required)* |
| `JWT_EXPIRES_IN` | `7d` | Token expiry duration |
| `BCRYPT_SALT_ROUNDS` | `12` | Salt rounds for `bcryptjs` hashing |
| `GEMINI_API_KEY` | `your_gemini_api_key_here` | Google Gemini API key *(required, backend only)* |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Gemini model ID |
| `FRONTEND_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |

**Frontend (`frontend/.env`)**

| Variable | Example | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000/api` | Backend API base URL (set to your Render URL + `/api` on Vercel) |

## 📡 API Endpoints

| Group | Method | Path | Description |
| --- | --- | --- | --- |
| **Health** | `GET` | `/api/health` | Public health check (`{ status: "ok" }`) |
| **Auth** | `POST` | `/api/auth/register` | Register and return `{ token, user }` *(rate-limited)* |
| | `POST` | `/api/auth/login` | Login and return `{ token, user }` *(rate-limited)* |
| | `GET` | `/api/auth/me` | Get current user *(Bearer JWT)* |
| | `PUT` | `/api/auth/profile` | Update name, target role, and skills *(Bearer JWT)* |
| | `PUT` | `/api/auth/password` | Change password after verifying current password *(Bearer JWT)* |
| | `DELETE` | `/api/auth/account` | Confirm password and delete account *(Bearer JWT)* |
| | `GET` | `/api/auth/stats` | Get resume, interview, roadmap counts and member-since date *(Bearer JWT)* |
| **Resumes** | `POST` | `/api/resumes` | Upload PDF (`resume` field, max 5 MB), extract text, save *(Bearer JWT)* |
| | `GET` | `/api/resumes` | List user's resumes with preview and latest review summary *(Bearer JWT)* |
| | `GET` | `/api/resumes/:id` | Get full extracted text for one resume *(Bearer JWT)* |
| | `DELETE` | `/api/resumes/:id` | Delete a resume *(Bearer JWT)* |
| **Reviews** | `POST` | `/api/resumes/:id/review` | Generate or return cached AI review (`{ regenerate: true }` to refresh) *(Bearer JWT, AI limit)* |
| | `GET` | `/api/resumes/:id/review` | Get saved AI review *(Bearer JWT)* |
| **Interviews** | `POST` | `/api/interviews` | Create session and generate tailored questions *(Bearer JWT, AI limit)* |
| | `GET` | `/api/interviews` | List user's interviews *(Bearer JWT)* |
| | `GET` | `/api/interviews/:id` | Get interview (hides scores and hints while `in_progress`) *(Bearer JWT)* |
| | `POST` | `/api/interviews/:id/submit` | Save answers, evaluate in one batched AI call, return report *(Bearer JWT, AI limit)* |
| | `DELETE` | `/api/interviews/:id` | Delete an interview *(Bearer JWT)* |
| **Roadmaps** | `POST` | `/api/roadmaps` | Generate or return cached skill gap roadmap *(Bearer JWT, AI limit)* |
| | `GET` | `/api/roadmaps/latest` | Get the user's latest roadmap *(Bearer JWT)* |
| | `GET` | `/api/roadmaps/:id` | Get a roadmap by ID *(Bearer JWT)* |
| | `DELETE` | `/api/roadmaps/:id` | Delete a roadmap *(Bearer JWT)* |

## 🔒 Security

- JWT Bearer authentication with configurable expiry and `bcryptjs` hashing
- `helmet()` security headers and `1mb` JSON body size limit
- Rate limiting via `express-rate-limit` (10 req / 15 min per IP on login/register; 20 req / hr per user on AI endpoints) with `trust proxy` enabled for Render
- Origin-restricted CORS via `FRONTEND_URL` (`credentials: false`)
- Zod validation for incoming requests and AI JSON outputs (plus 1 retry on invalid format)
- Ownership checks (`user_id`) on every resume, review, interview, and roadmap query
- Prompt injection guards wrapping resume text and interview answers as passive data, with derived scores computed in code
- Secrets kept strictly in environment variables (`.env` gitignored; required vars fail fast at startup)

## 📸 Screenshots

Place screenshots in `docs/screenshots/`:

- Landing — `docs/screenshots/landing.png` *(placeholder)*
- Dashboard — `docs/screenshots/dashboard.png` *(placeholder)*
- Resume Review — `docs/screenshots/resume-review.png` *(placeholder)*
- Interview Session — `docs/screenshots/interview-session.png` *(placeholder)*
- Interview Report — `docs/screenshots/interview-report.png` *(placeholder)*
- Skill Roadmap — `docs/screenshots/roadmap.png` *(placeholder)*
- Profile — `docs/screenshots/profile.png` *(placeholder)*

## ⚠️ Known Limitations

- Free-tier Render cold starts (30–60 seconds on the first request after idling)
- Gemini API quota limits (`429`) and occasional temporary `503` errors
- Scanned or image-only PDFs are not supported (`pdf-parse` reads embedded text only)
- No email verification or forgot-password flow yet
- Skill roadmap checklist progress is stored in browser `localStorage` (not synced across devices)

🔮 Future Improvements

- Voice-based AI Interview
- Resume Versioning
- Cloud Storage for Resume Uploads
- Email Verification
- Forgot Password
- AI Career Roadmap
- AI Cover Letter Generator
- AI Job Recommendation
- Company-wise Interview Questions
- Interview Analytics Dashboard

## 👨‍💻 Author

**Raghav Agarwal** — [GitHub](https://github.com/Raghav-1703) · [LinkedIn](https://www.linkedin.com/in/raghav-agarwal-a25136313/)
