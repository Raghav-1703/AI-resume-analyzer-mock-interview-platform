import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../database/db.js';
import config from '../utils/config.js';
import {
  changePasswordSchema,
  deleteAccountSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from '../validations/authValidation.js';

function generateToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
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

    const passwordHash = await bcrypt.hash(password, config.bcryptSaltRounds);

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

export async function updateProfile(req, res, next) {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: formatZodIssues(parsed.error),
      });
    }

    const { full_name, target_role, skills } = parsed.data;

    const result = await pool.query(
      `UPDATE users
       SET full_name = $1, target_role = $2, skills = $3
       WHERE id = $4
       RETURNING id, full_name, email, target_role, skills, created_at`,
      [full_name, target_role, skills, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json({ user: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: formatZodIssues(parsed.error),
      });
    }

    const { current_password, new_password } = parsed.data;

    if (current_password === new_password) {
      return res.status(400).json({
        error: 'New password must be different from your current password',
      });
    }

    const userResult = await pool.query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isMatch = await bcrypt.compare(
      current_password,
      userResult.rows[0].password_hash
    );
    if (!isMatch) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    const newHash = await bcrypt.hash(new_password, config.bcryptSaltRounds);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [
      newHash,
      req.user.id,
    ]);

    return res.status(200).json({ message: 'Password updated successfully' });
  } catch (err) {
    return next(err);
  }
}

export async function deleteAccount(req, res, next) {
  try {
    const parsed = deleteAccountSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: formatZodIssues(parsed.error),
      });
    }

    const { password } = parsed.data;

    const userResult = await pool.query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isMatch = await bcrypt.compare(
      password,
      userResult.rows[0].password_hash
    );
    if (!isMatch) {
      return res.status(401).json({ error: 'Incorrect password' });
    }

    await pool.query('DELETE FROM users WHERE id = $1', [req.user.id]);

    return res.status(200).json({ message: 'Account deleted successfully' });
  } catch (err) {
    return next(err);
  }
}

export async function getStats(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT
         u.created_at AS member_since,
         (SELECT COUNT(*)::int FROM resumes WHERE user_id = $1) AS resumes_count,
         (SELECT COUNT(*)::int FROM interviews WHERE user_id = $1 AND status = 'completed') AS completed_interviews_count,
         (SELECT COUNT(*)::int FROM skill_roadmaps WHERE user_id = $1) AS roadmaps_count
       FROM users u
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json({ stats: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}
