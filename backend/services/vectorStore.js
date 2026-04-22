import { readFileSync, writeFileSync, existsSync, mkdirSync, unlinkSync } from 'fs';
import { join } from 'path';

const STORE_DIR = process.env.VECTOR_STORE_DIR || './vectorstore';
if (!existsSync(STORE_DIR)) mkdirSync(STORE_DIR, { recursive: true });

// In-memory cache: Map<sessionId, doc[]>
// Loaded from disk once on first access, kept in memory.
// Never read from disk during vsAdd — only vsFlush writes to disk.
const cache = new Map();

function storePath(sessionId) {
  return join(STORE_DIR, `session_${sessionId.replace(/-/g, '_')}.json`);
}

function loadFromDisk(sessionId) {
  const p = storePath(sessionId);
  if (!existsSync(p)) return [];
  try {
    return JSON.parse(readFileSync(p, 'utf-8')).docs || [];
  } catch {
    return [];
  }
}

function saveToDisk(sessionId, docs) {
  writeFileSync(storePath(sessionId), JSON.stringify({ docs }));
}

function getSession(sessionId) {
  if (!cache.has(sessionId)) {
    cache.set(sessionId, loadFromDisk(sessionId));
  }
  return cache.get(sessionId);
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-10);
}

export function vsAdd(sessionId, ids, embeddings, documents, metadatas) {
  const docs = getSession(sessionId);
  for (let i = 0; i < ids.length; i++) {
    docs.push({
      id: ids[i],
      embedding: embeddings[i],
      document: documents[i],
      metadata: metadatas[i],
    });
  }
  // No disk write here — call vsFlush once after all batches are done.
}

export function vsFlush(sessionId) {
  const docs = cache.get(sessionId);
  if (docs !== undefined) {
    saveToDisk(sessionId, docs);
  }
}

export function vsQuery(sessionId, queryEmbedding, nResults = 10) {
  const docs = getSession(sessionId);
  if (!docs.length) return [];
  return docs
    .map(d => ({ document: d.document, metadata: d.metadata, score: cosine(queryEmbedding, d.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, nResults);
}

export function vsCount(sessionId) {
  return getSession(sessionId).length;
}

export function vsStats(sessionId) {
  const docs = getSession(sessionId);
  const files = {};
  for (const d of docs) {
    const fn = d.metadata?.filename;
    if (fn) files[fn] = (files[fn] || 0) + 1;
  }
  return { totalChunks: docs.length, files };
}

export function vsDeleteByFilename(sessionId, filename) {
  const docs = getSession(sessionId);
  const before = docs.length;
  const filtered = docs.filter(d => d.metadata?.filename !== filename);
  cache.set(sessionId, filtered);
  saveToDisk(sessionId, filtered);
  return before - filtered.length;
}

export function vsDeleteSession(sessionId) {
  cache.delete(sessionId);
  try { unlinkSync(storePath(sessionId)); } catch {}
}
