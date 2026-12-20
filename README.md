# Smart Career Assistant

AI resume analyzer, mock interview, and skill gap roadmap platform.

## Features

- Authentication (register, login, JWT session restore, protected routes)
- Resume upload, PDF text extraction, and history management
- AI resume review with score gauge, strengths, weaknesses, suggestions, and ATS feedback
- AI mock interviews with tailored questions, batched evaluation, and detailed report
- Skill gap roadmap with evidence-backed readiness score, phased timeline, and checklist progress
- Dashboard with live stats, quick actions, and recent activity
- Profile management (account details, password change, account deletion) and dark mode

## Tech Stack

- **Frontend:** React (Vite), React Router, Tailwind CSS, Axios, React Hook Form
- **Backend:** Node.js, Express.js, JWT, bcryptjs, Zod, Multer, pdf-parse, Helmet, express-rate-limit
- **Database:** PostgreSQL (Neon)
- **AI:** Google Gemini API
- **Deployment:** Vercel (frontend), Render (backend)

## Structure

```
├── frontend/          # Vite + React application
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── database/
│   │   ├── utils/
│   │   └── validations/
│   └── uploads/       # Temporary uploaded files (ignored by git)
└── README.md
```

## API Endpoints

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| `GET` | `/api/health` | Public | Health check (`{ status: "ok" }`) |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT + user |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT + user |
| `GET` | `/api/auth/me` | Bearer JWT | Return the currently authenticated user |
| `PUT` | `/api/auth/profile` | Bearer JWT | Update `full_name`, `target_role`, and `skills` |
| `PUT` | `/api/auth/password` | Bearer JWT | Change password after verifying current password |
| `DELETE` | `/api/auth/account` | Bearer JWT | Confirm password and permanently delete account |
| `GET` | `/api/auth/stats` | Bearer JWT | Return user counts (resumes, completed interviews, roadmaps) and member-since date |
| `POST` | `/api/resumes` | Bearer JWT | Upload a PDF resume (`resume` field, max 5 MB), extract text, and save |
| `GET` | `/api/resumes` | Bearer JWT | List current user's resumes with a 200-char preview |
| `GET` | `/api/resumes/:id` | Bearer JWT | Return full extracted text for one resume owned by the user |
| `DELETE` | `/api/resumes/:id` | Bearer JWT | Delete a resume owned by the user |
| `POST` | `/api/resumes/:id/review` | Bearer JWT | Generate (or return cached) AI resume review; pass `{ regenerate: true }` to refresh |
| `GET` | `/api/resumes/:id/review` | Bearer JWT | Return saved AI review for a resume owned by the user |
| `POST` | `/api/interviews` | Bearer JWT | Create an interview and generate tailored AI questions |
| `GET` | `/api/interviews` | Bearer JWT | List current user's mock interviews |
| `GET` | `/api/interviews/:id` | Bearer JWT | Get interview (hides scores/hints while `in_progress`) |
| `POST` | `/api/interviews/:id/submit` | Bearer JWT | Save all answers, evaluate in one batched AI call, return report |
| `DELETE` | `/api/interviews/:id` | Bearer JWT | Delete an interview owned by the user |
| `POST` | `/api/roadmaps` | Bearer JWT | Generate (or return cached) skill gap roadmap with code-computed readiness score |
| `GET` | `/api/roadmaps/latest` | Bearer JWT | Return the user's latest saved skill roadmap |
| `GET` | `/api/roadmaps/:id` | Bearer JWT | Return a skill roadmap owned by the user |
| `DELETE` | `/api/roadmaps/:id` | Bearer JWT | Delete a skill roadmap owned by the user |

## Environment Variables (`backend/.env`)

| Variable | Default | Description |
| -------- | ------- | ----------- |
| `PORT` | `5000` | Port for the Express server |
| `DATABASE_URL` | — | PostgreSQL (Neon) connection string |
| `JWT_SECRET` | *(required)* | Secret key used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | `7d` | JWT expiration duration (e.g. `1h`, `7d`) |
| `BCRYPT_SALT_ROUNDS` | `12` | Salt rounds used when hashing passwords with `bcryptjs` |
| `GEMINI_API_KEY` | *(required)* | Google Gemini API key |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Google Gemini model name |
| `FRONTEND_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |

