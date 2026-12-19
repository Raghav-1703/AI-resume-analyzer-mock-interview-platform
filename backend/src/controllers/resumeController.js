import pool from '../database/db.js';
import { parsePdfBuffer } from '../utils/pdfParser.js';

function parseResumeId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) {
    return null;
  }
  return id;
}

export async function uploadResume(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF resume file' });
    }

    const { text, pageCount } = await parsePdfBuffer(req.file.buffer);

    const result = await pool.query(
      `INSERT INTO resumes (user_id, file_name, extracted_text, page_count)
       VALUES ($1, $2, $3, $4)
       RETURNING id, file_name, page_count, created_at, LEFT(extracted_text, 200) AS preview`,
      [req.user.id, req.file.originalname, text, pageCount]
    );

    return res.status(201).json({ resume: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function listResumes(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, file_name, page_count, created_at, LEFT(extracted_text, 200) AS preview
       FROM resumes
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({ resumes: result.rows });
  } catch (err) {
    return next(err);
  }
}

export async function getResumeById(req, res, next) {
  try {
    const id = parseResumeId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid resume ID' });
    }

    const result = await pool.query(
      `SELECT id, file_name, extracted_text, page_count, created_at
       FROM resumes
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    return res.status(200).json({ resume: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function deleteResume(req, res, next) {
  try {
    const id = parseResumeId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid resume ID' });
    }

    const result = await pool.query(
      `DELETE FROM resumes
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    return res.status(200).json({ message: 'Resume deleted', id: result.rows[0].id });
  } catch (err) {
    return next(err);
  }
}
