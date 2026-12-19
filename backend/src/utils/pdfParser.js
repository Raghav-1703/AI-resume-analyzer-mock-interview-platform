import pdfParse from 'pdf-parse/lib/pdf-parse.js';

export async function parsePdfBuffer(buffer) {
  let data;
  try {
    data = await pdfParse(buffer);
  } catch {
    const err = new Error(
      'Failed to read this PDF file. Please upload a valid, unencrypted PDF.'
    );
    err.statusCode = 400;
    throw err;
  }

  const text = (data.text || '').trim();
  if (!text) {
    const err = new Error(
      'No readable text found in this PDF. Please upload a text-based PDF instead of a scanned image.'
    );
    err.statusCode = 400;
    throw err;
  }

  return {
    text,
    pageCount: data.numpages || null,
  };
}
