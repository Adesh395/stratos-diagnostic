import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-4-6';

let client = null;
function getClient() {
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client;
}

export async function callClaude({ system, prompt, maxTokens = 8192, jsonMode = false }) {
  const messages = [{ role: 'user', content: prompt }];
  const systemPrompt = jsonMode
    ? `${system}\n\nIMPORTANT: Respond with ONLY valid JSON. No markdown code blocks, no preamble, no explanation. Just the raw JSON object.`
    : system;

  const response = await getClient().messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system: systemPrompt,
    messages,
  });

  const text = response.content[0]?.text || '';

  if (jsonMode) {
    const cleaned = text.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) return JSON.parse(match[0]);
      throw new Error('Claude returned invalid JSON');
    }
  }

  return text;
}

export async function* streamClaude({ system, messages, maxTokens = 4096 }) {
  const stream = await getClient().messages.stream({
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages,
  });

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
      yield event.delta.text;
    }
  }
}
