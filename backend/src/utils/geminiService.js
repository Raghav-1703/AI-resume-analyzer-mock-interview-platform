import { GoogleGenAI } from '@google/genai';
import config from './config.js';

const DEFAULT_TIMEOUT_MS = 30000;
const MAX_ATTEMPTS = 2; // Initial try + 1 retry on JSON/Zod validation failure

const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });

function createAppError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function withTimeout(promise, timeoutMs) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = createAppError(
        'The AI request timed out. Please try again.',
        504
      );
      err.isTimeout = true;
      reject(err);
    }, timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timer);
  });
}

function sanitizeErrorMessage(message) {
  let safe = String(message || '');
  if (config.geminiApiKey) {
    safe = safe.split(config.geminiApiKey).join('[REDACTED]');
  }
  return safe.replace(/([?&]key=)[^&\s"']+/gi, '$1[REDACTED]');
}

function logGeminiError(err, attempt) {
  console.error('[Gemini call failed]', {
    attempt,
    model: config.geminiModel,
    name: err?.name || 'Error',
    status: err?.status || err?.statusCode || null,
    message: sanitizeErrorMessage(err?.message),
  });
}

function mapGeminiError(err) {
  if (err?.isTimeout) {
    return err;
  }

  const status = err?.status || err?.statusCode;
  const rawMessage = String(err?.message || '').toLowerCase();

  if (
    status === 429 ||
    rawMessage.includes('429') ||
    rawMessage.includes('resource_exhausted') ||
    rawMessage.includes('rate limit') ||
    rawMessage.includes('quota')
  ) {
    return createAppError(
      'AI quota exceeded or rate limit reached (429). Please wait a moment and try again.',
      429
    );
  }

  if (
    status === 401 ||
    status === 403 ||
    rawMessage.includes('api key') ||
    rawMessage.includes('api_key') ||
    rawMessage.includes('api_key_invalid') ||
    rawMessage.includes('unauthenticated') ||
    rawMessage.includes('permission_denied')
  ) {
    return createAppError(
      `Invalid Gemini API key (${status || 401}). Please verify GEMINI_API_KEY in backend/.env.`,
      500
    );
  }

  if (
    status === 404 ||
    (rawMessage.includes('model') &&
      (rawMessage.includes('not found') ||
        rawMessage.includes('not supported') ||
        rawMessage.includes('is not available')))
  ) {
    return createAppError(
      `Invalid or unavailable Gemini model name "${config.geminiModel}" (404). Please check GEMINI_MODEL in backend/.env.`,
      502
    );
  }

  if (
    status === 400 &&
    (rawMessage.includes('schema') ||
      rawMessage.includes('responseschema') ||
      rawMessage.includes('response_schema') ||
      rawMessage.includes('responsemimetype') ||
      rawMessage.includes('response_mime_type'))
  ) {
    return createAppError(
      'Invalid Gemini response schema configuration (400). Please check responseSchema in the server.',
      502
    );
  }

  if (status === 400) {
    return createAppError(
      'Gemini rejected the request (400). Check the server logs for details.',
      502
    );
  }

  if (status === 503 || rawMessage.includes('unavailable') || rawMessage.includes('overloaded')) {
    return createAppError(
      'Gemini AI service is temporarily unavailable (503). Please try again shortly.',
      503
    );
  }

  if (rawMessage.includes('timeout') || rawMessage.includes('aborted')) {
    return createAppError('The AI request timed out. Please try again.', 504);
  }

  return createAppError(
    'AI analysis failed due to an unexpected service error. Check server logs for details.',
    502
  );
}

/**
 * Sends a prompt to Gemini expecting structured JSON output, validates it
 * with Zod, and retries once if parsing or schema validation fails.
 */
export async function generateStructuredJson({
  prompt,
  responseSchema,
  zodSchema,
  systemInstruction,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}) {
  if (!config.geminiApiKey) {
    throw createAppError(
      'GEMINI_API_KEY is not configured on the server.',
      500
    );
  }

  let lastValidationError = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const attemptPrompt =
      attempt === 1
        ? prompt
        : `${prompt}\n\nIMPORTANT: Your previous response did not match the required JSON schema. Return valid JSON strictly matching every field and constraint.`;

    let response;
    try {
      response = await withTimeout(
        ai.models.generateContent({
          model: config.geminiModel,
          contents: attemptPrompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema,
            ...(systemInstruction ? { systemInstruction } : {}),
          },
        }),
        timeoutMs
      );
    } catch (err) {
      logGeminiError(err, attempt);
      throw mapGeminiError(err);
    }

    const rawText = (response?.text || '').trim();
    if (!rawText) {
      lastValidationError = 'Empty AI response';
      continue;
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      lastValidationError = 'Invalid JSON returned by AI';
      continue;
    }

    if (!zodSchema) {
      return parsed;
    }

    const validated = zodSchema.safeParse(parsed);
    if (validated.success) {
      return validated.data;
    }

    lastValidationError = validated.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
  }

  throw createAppError(
    `AI returned an unexpected format (${lastValidationError}). Please try again.`,
    502
  );
}
