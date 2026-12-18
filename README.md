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

