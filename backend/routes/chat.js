import express from 'express';
import { sessions } from './analyze.js';
import { retrieveRelevantChunks } from '../services/ragService.js';
import { streamClaude } from '../services/llmService.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
  const { sessionId, message, history = [] } = req.body;

  if (!sessionId || !message) {
    return res.status(400).json({ error: 'sessionId and message are required' });
  }

  const session = sessions.get(sessionId);

  // Retrieve relevant SOP chunks for this question
  const chunks = await retrieveRelevantChunks(sessionId, message, 6);
  const sopContext = chunks.length > 0
    ? chunks.map(c => `[Source: ${c.metadata.filename}, Chunk ${c.metadata.chunkIndex}]\n${c.document}`).join('\n\n---\n\n')
    : 'No SOP documents in knowledge base.';

  const reportSummary = session?.report
    ? `DIAGNOSTIC REPORT CONTEXT:
Executive Summary: ${session.report.executiveSummary}
Industry: ${session.industry} / ${session.department}
Strategic Goal: ${session.strategicGoal}
Top Use Cases: ${session.report.useCases?.slice(0, 3).map(u => u.name).join(', ')}
`
    : '';

  const systemPrompt = `You are StratosAI, an expert AI transformation advisor embedded in an enterprise diagnostic platform. You have deep knowledge of AI/ML architectures, enterprise operations, and the specific business context below.

${reportSummary}

RETRIEVED SOP DOCUMENTATION (${chunks.length} relevant sections):
${sopContext}

GUIDELINES:
- Always cite your sources when referencing uploaded documents: "Based on your SOP: [filename], Chunk N..."
- Be specific, actionable, and grounded in their business context
- If refining a recommendation, be precise about what changes and why
- If no relevant SOP context exists, acknowledge this and provide best-practice guidance
- Keep responses focused and enterprise-appropriate
- Format complex responses with clear headers and bullet points`;

  // Set up SSE streaming
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const messages = [
    ...history.slice(-10).map(h => ({ role: h.role, content: h.content })),
    { role: 'user', content: message },
  ];

  let fullResponse = '';

  try {
    for await (const chunk of streamClaude({ system: systemPrompt, messages, maxTokens: 2048 })) {
      fullResponse += chunk;
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    }

    // Save to session history
    if (session) {
      session.chatHistory.push(
        { role: 'user', content: message },
        { role: 'assistant', content: fullResponse }
      );
    }

    const sources = chunks.map(c => ({
      filename: c.metadata.filename,
      chunkIndex: c.metadata.chunkIndex,
      score: Math.round(c.score * 100),
    }));

    res.write(`data: ${JSON.stringify({ done: true, sources })}\n\n`);
    res.end();
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  }
});

export default router;
