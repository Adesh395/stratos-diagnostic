import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import uploadRouter from './routes/upload.js';
import analyzeRouter from './routes/analyze.js';
import chatRouter from './routes/chat.js';
import sessionRouter from './routes/session.js';
import { errorHandler } from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/upload', uploadRouter);
app.use('/api/analyze', analyzeRouter);
app.use('/api/chat', chatRouter);
app.use('/api/session', sessionRouter);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    embedding: process.env.EMBEDDING_PROVIDER || 'openai',
    model: process.env.CLAUDE_MODEL || 'claude-sonnet-4-6',
  });
});

app.use(errorHandler);

process.on('unhandledRejection', (err) => {
  console.error('[FATAL unhandledRejection]', err);
});
process.on('uncaughtException', (err) => {
  console.error('[FATAL uncaughtException]', err);
});

// Memory monitor — log every 10s to see where growth occurs
setInterval(() => {
  const m = process.memoryUsage();
  console.log(`[MEM] rss=${Math.round(m.rss/1e6)}MB heap=${Math.round(m.heapUsed/1e6)}MB ext=${Math.round(m.external/1e6)}MB`);
}, 10000).unref();

app.listen(PORT, () => {
  console.log(`\nStratosAI Backend running on http://localhost:${PORT}`);
  console.log(`   Embedding: ${process.env.EMBEDDING_PROVIDER || 'openai'}`);
  console.log(`   Model:     ${process.env.CLAUDE_MODEL || 'claude-sonnet-4-6'}`);
  console.log(`   Vector store: ./vectorstore/\n`);
});
