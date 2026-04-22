import https from 'https';
import http from 'http';
import { chunkText } from '../utils/chunker.js';
import { vsAdd, vsFlush, vsQuery, vsCount, vsStats, vsDeleteByFilename, vsDeleteSession } from './vectorStore.js';

function post(urlStr, headers, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlStr);
    const lib = url.protocol === 'https:' ? https : http;
    const payload = Buffer.from(body, 'utf-8');
    const req = lib.request({
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + url.search,
      method: 'POST',
      headers: { ...headers, 'Content-Length': payload.length },
      timeout: 30000,
    }, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf-8');
        resolve({ status: res.statusCode, ok: res.statusCode >= 200 && res.statusCode < 300, body });
      });
    });
    req.on('error', reject);
    req.on('timeout', () => req.destroy(new Error('Request timeout')));
    req.write(payload);
    req.end();
  });
}

async function getEmbedding(text) {
  const provider = process.env.EMBEDDING_PROVIDER || 'openai';

  if (provider === 'ollama') {
    const r = await post(
      `${process.env.OLLAMA_URL || 'http://localhost:11434'}/api/embeddings`,
      { 'Content-Type': 'application/json' },
      JSON.stringify({ model: process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text', prompt: text }),
    );
    if (!r.ok) throw new Error(`Ollama embedding failed: ${r.status}`);
    return JSON.parse(r.body).embedding;
  }

  const r = await post(
    'https://api.openai.com/v1/embeddings',
    { 'Content-Type': 'application/json', 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` },
    JSON.stringify({ model: 'text-embedding-ada-002', input: text.slice(0, 8000) }),
  );
  if (!r.ok) throw new Error(`OpenAI embedding failed: ${r.status} ${r.body.slice(0, 200)}`);
  return JSON.parse(r.body).data[0].embedding;
}

export async function ingestDocument(sessionId, text, filename, onProgress) {
  const chunks = chunkText(text, filename);
  onProgress?.({ stage: 'chunking', total: chunks.length, done: 0 });

  const BATCH = 5;
  for (let i = 0; i < chunks.length; i += BATCH) {
    const batch = chunks.slice(i, i + BATCH);
    const embeddings = [];
    for (const chunk of batch) {
      embeddings.push(await getEmbedding(chunk.content));
    }

    vsAdd(
      sessionId,
      batch.map(c => c.id),
      embeddings,
      batch.map(c => c.content),
      batch.map(c => c.metadata),
    );

    onProgress?.({ stage: 'embedding', total: chunks.length, done: Math.min(i + BATCH, chunks.length) });
  }

  vsFlush(sessionId);

  return { filename, chunks: chunks.length };
}

export async function retrieveRelevantChunks(sessionId, query, nResults = 10) {
  try {
    const count = vsCount(sessionId);
    if (count === 0) return [];
    const queryEmbedding = await getEmbedding(query);
    return vsQuery(sessionId, queryEmbedding, Math.min(nResults, count));
  } catch {
    return [];
  }
}

export function getKBStats(sessionId) {
  return vsStats(sessionId);
}

export function deleteFile(sessionId, filename) {
  return vsDeleteByFilename(sessionId, filename);
}

export function clearSession(sessionId) {
  vsDeleteSession(sessionId);
}
