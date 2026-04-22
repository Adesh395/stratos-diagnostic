import express from 'express';
import { sessions } from './analyze.js';
import { clearSession } from '../services/ragService.js';

const router = express.Router();

router.get('/:sessionId', (req, res) => {
  const session = sessions.get(req.params.sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  res.json(session);
});

router.delete('/:sessionId', async (req, res, next) => {
  try {
    await clearSession(req.params.sessionId);
    sessions.delete(req.params.sessionId);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
