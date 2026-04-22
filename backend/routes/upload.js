import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { parseFile } from '../utils/fileParser.js';
import { ingestDocument, getKBStats, deleteFile } from '../services/ragService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = express.Router();

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: (parseInt(process.env.MAX_FILE_SIZE_MB) || 50) * 1024 * 1024 },
  fileFilter(req, file, cb) {
    const allowed = ['.pdf', '.docx', '.txt', '.md'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error(`File type not supported: ${ext}`));
  },
});

// SSE helper
function sendSSE(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

router.post('/', upload.array('files', 20), async (req, res, next) => {
  const { sessionId } = req.body;
  if (!sessionId) return res.status(400).json({ error: 'sessionId required' });
  if (!req.files?.length) return res.status(400).json({ error: 'No files uploaded' });

  // Switch to SSE streaming
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  try {
    let totalChunks = 0;
    const processed = [];

    for (const file of req.files) {
      const m0 = process.memoryUsage();
      console.log(`[UPLOAD] ${file.originalname} size=${file.size}B rss=${Math.round(m0.rss/1e6)}MB ext=${Math.round(m0.external/1e6)}MB`);
      sendSSE(res, 'progress', { stage: 'parsing', filename: file.originalname });

      const text = await parseFile(file.buffer, file.originalname);
      const m1 = process.memoryUsage();
      console.log(`[PARSED] chars=${text.length} rss=${Math.round(m1.rss/1e6)}MB ext=${Math.round(m1.external/1e6)}MB`);

      sendSSE(res, 'progress', { stage: 'chunking', filename: file.originalname });

      const result = await ingestDocument(sessionId, text, file.originalname, (prog) => {
        sendSSE(res, 'progress', { stage: prog.stage, filename: file.originalname, done: prog.done, total: prog.total });
      });

      totalChunks += result.chunks;
      processed.push({ filename: file.originalname, chunks: result.chunks });

      sendSSE(res, 'file_complete', { filename: file.originalname, chunks: result.chunks });
    }

    const stats = await getKBStats(sessionId);

    sendSSE(res, 'complete', {
      filesProcessed: processed.length,
      totalChunks,
      files: processed,
      kbStats: stats,
    });

    res.end();
  } catch (err) {
    sendSSE(res, 'error', { message: err.message });
    res.end();
  }
});

router.post('/text', async (req, res, next) => {
  const { sessionId, text, label } = req.body;
  if (!sessionId) return res.status(400).json({ error: 'sessionId required' });
  if (!text || !text.trim()) return res.status(400).json({ error: 'text required' });

  const filename = (label || 'Pasted Text').trim();

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  try {
    sendSSE(res, 'progress', { stage: 'chunking', filename });

    const result = await ingestDocument(sessionId, text.trim(), filename, (prog) => {
      sendSSE(res, 'progress', { stage: prog.stage, filename, done: prog.done, total: prog.total });
    });

    sendSSE(res, 'file_complete', { filename, chunks: result.chunks });

    const stats = await getKBStats(sessionId);
    sendSSE(res, 'complete', {
      filesProcessed: 1,
      totalChunks: result.chunks,
      files: [{ filename, chunks: result.chunks }],
      kbStats: stats,
    });

    res.end();
  } catch (err) {
    sendSSE(res, 'error', { message: err.message });
    res.end();
  }
});

router.get('/stats/:sessionId', async (req, res, next) => {
  try {
    const stats = await getKBStats(req.params.sessionId);
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

router.delete('/file/:sessionId', async (req, res, next) => {
  try {
    const { filename } = req.body;
    if (!filename) return res.status(400).json({ error: 'filename required' });
    const removed = await deleteFile(req.params.sessionId, filename);
    const stats = await getKBStats(req.params.sessionId);
    res.json({ removed, stats });
  } catch (err) {
    next(err);
  }
});

export default router;
