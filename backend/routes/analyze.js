import express from 'express';
import { generateDiagnostic } from '../services/analysisService.js';

const router = express.Router();

// In-memory session store (sufficient for local deployment)
const sessions = new Map();

router.post('/', async (req, res, next) => {
  const { sessionId, industry, department, subDepartment, strategicGoal, painPoints } = req.body;

  if (!sessionId) return res.status(400).json({ error: 'sessionId required' });
  if (!industry || !department || !strategicGoal || !painPoints) {
    return res.status(400).json({ error: 'industry, department, strategicGoal, and painPoints are required' });
  }

  try {
    const { report, retrievedChunks } = await generateDiagnostic(sessionId, {
      industry,
      department,
      subDepartment,
      strategicGoal,
      painPoints,
    });

    const session = {
      sessionId,
      industry,
      department,
      subDepartment,
      strategicGoal,
      painPoints,
      report,
      retrievedChunks,
      generatedAt: new Date().toISOString(),
      chatHistory: [],
    };

    sessions.set(sessionId, session);

    res.json({ success: true, report, retrievedChunks, generatedAt: session.generatedAt });
  } catch (err) {
    next(err);
  }
});

export { sessions };
export default router;
