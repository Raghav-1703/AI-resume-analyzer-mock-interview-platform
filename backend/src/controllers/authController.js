import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../database/db.js';
import { registerSchema, loginSchema } from '../validations/authValidation.js';

const SALT_ROUNDS = 10;

function generateToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const err = new Error('JWT_SECRET is not configured');
    err.statusCode = 500;
    throw err;
  }

  return jwt.sign({ id: user.id, email: user.email }, secret, {
    expiresIn: '7d',
  });
}

function formatZodIssues(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

export async function register(req, res, next) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: formatZodIssues(parsed.error),
      });
    }

    const { full_name, email, password, target_role, skills } = parsed.data;

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [
      email,
    ]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, target_role, skills)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, full_name, email, target_role, skills, created_at`,
      [full_name, email, passwordHash, target_role, skills]
    );

    const user = result.rows[0];
    const token = generateToken(user);

    return res.status(201).json({ token, user });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: formatZodIssues(parsed.error),
      });
    }

    const { email, password } = parsed.data;

    const result = await pool.query(
      `SELECT id, full_name, email, password_hash, target_role, skills, created_at
       FROM users
       WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const row = result.rows[0];
    const isMatch = await bcrypt.compare(password, row.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const { password_hash: _passwordHash, ...user } = row;
    const token = generateToken(user);

    return res.status(200).json({ token, user });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, target_role, skills, created_at
       FROM users
       WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json({ user: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}
