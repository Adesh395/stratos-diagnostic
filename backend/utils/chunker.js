const CHUNK_SIZE = 2000;
const OVERLAP = 200;
const MAX_CHUNKS = 400;

export function chunkText(text, filename) {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  const chunks = [];
  let start = 0;
  let index = 0;

  while (start < cleaned.length) {
    const end = Math.min(start + CHUNK_SIZE, cleaned.length);
    let chunkEnd = end;

    // Try to break at sentence boundary
    if (end < cleaned.length) {
      const sentenceEnd = cleaned.lastIndexOf('.', end);
      if (sentenceEnd > start + CHUNK_SIZE * 0.5) {
        chunkEnd = sentenceEnd + 1;
      }
    }

    const content = cleaned.slice(start, chunkEnd).trim();
    if (content.length > 50) {
      chunks.push({
        id: `${filename}-chunk-${index}`,
        content,
        metadata: {
          filename,
          chunkIndex: index,
          startChar: start,
          endChar: chunkEnd,
          tokenEstimate: Math.round(content.length / 4),
        },
      });
      index++;
    }

    start = chunkEnd - OVERLAP;
    if (start <= 0 || start >= cleaned.length) break;
    if (chunks.length >= MAX_CHUNKS) break;
  }

  return chunks;
}
