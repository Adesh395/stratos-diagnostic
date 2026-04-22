import mammoth from 'mammoth';
import path from 'path';

export async function parseFile(buffer, filename) {
  const ext = path.extname(filename).toLowerCase();

  switch (ext) {
    case '.pdf':
      return parsePdf(buffer);
    case '.docx':
      return parseDocx(buffer);
    case '.txt':
    case '.md':
      return buffer.toString('utf-8');
    default:
      throw new Error(`Unsupported file type: ${ext}. Accepted: .pdf, .docx, .txt`);
  }
}

async function parsePdf(buffer) {
  const { default: pdfParse } = await import('pdf-parse');
  const data = await pdfParse(buffer, {
    pagerender: async (pageData) => {
      const content = await pageData.getTextContent({ normalizeWhitespace: true });
      return content.items.map(i => i.str).join(' ');
    },
  });
  return data.text;
}

async function parseDocx(buffer) {
  const result = await mammoth.extractRawText({ buffer });
  if (result.messages.length > 0) {
    console.warn('[fileParser] DOCX warnings:', result.messages);
  }
  return result.value;
}
