CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  target_role VARCHAR(255),
  skills TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
