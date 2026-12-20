# Smart Career Assistant

AI resume analyzer and mock interview platform.

## Tech Stack

- **Frontend:** React (Vite), React Router, Tailwind CSS, Axios, React Hook Form
- **Backend:** Node.js, Express.js, JWT, bcrypt, Multer, pdf-parse
- **Database:** PostgreSQL (Neon, with `pgvector` planned)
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
| `POST` | `/api/resumes` | Bearer JWT | Upload a PDF resume (`resume` field, max 5 MB), extract text, and save |
| `GET` | `/api/resumes` | Bearer JWT | List current user's resumes with a 200-char preview |
| `GET` | `/api/resumes/:id` | Bearer JWT | Return full extracted text for one resume owned by the user |
| `DELETE` | `/api/resumes/:id` | Bearer JWT | Delete a resume owned by the user |
| `POST` | `/api/resumes/:id/review` | Bearer JWT | Generate (or return cached) AI resume review; pass `{ regenerate: true }` to refresh |
| `GET` | `/api/resumes/:id/review` | Bearer JWT | Return saved AI review for a resume owned by the user |

## Environment Variables (`backend/.env`)

| Variable | Default | Description |
| -------- | ------- | ----------- |
| `PORT` | `5000` | Port for the Express server |
| `DATABASE_URL` | — | PostgreSQL (Neon) connection string |
| `JWT_SECRET` | *(required)* | Secret key used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | `7d` | JWT expiration duration (e.g. `1h`, `7d`) |
| `BCRYPT_SALT_ROUNDS` | `12` | Salt rounds used when hashing passwords with `bcryptjs` |
| `GEMINI_API_KEY` | *(required)* | Google Gemini API key |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Google Gemini model name |

