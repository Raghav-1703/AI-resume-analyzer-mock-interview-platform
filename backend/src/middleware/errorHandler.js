import multer from 'multer';

export default function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res
        .status(400)
        .json({ error: 'File is too large. Maximum allowed size is 5 MB.' });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        error: 'Unexpected file field. Please upload using the "resume" field.',
      });
    }
    return res.status(400).json({ error: err.message || 'File upload failed' });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  if (err.code === '23505') {
    return res.status(409).json({ error: 'Resource already exists' });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('Server error:', {
      name: err.name || 'Error',
      code: err.code || null,
      message: err.message || 'Internal server error',
    });
  }

  const message =
    statusCode >= 500 && !err.statusCode
      ? 'Internal server error'
      : err.message || 'Internal server error';

  return res.status(statusCode).json({ error: message });
}
