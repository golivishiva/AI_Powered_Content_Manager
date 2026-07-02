const axios = require('axios');

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-6';

/**
 * Sends a prompt to Claude and returns the plain text reply.
 */
async function askClaude(promptText, maxTokens = 800) {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      'Missing ANTHROPIC_API_KEY. Add it to your .env file to enable AI features.'
    );
  }

  const response = await axios.post(
    ANTHROPIC_API_URL,
    {
      model: MODEL,
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: promptText }],
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
    }
  );

  const textBlocks = (response.data.content || [])
    .filter((block) => block.type === 'text')
    .map((block) => block.text);

  return textBlocks.join('\n').trim();
}

/** Generate new content from a short prompt/topic. */
async function generateContent({ topic, tone = 'neutral', length = 'medium' }) {
  const prompt = `Write a piece of content about: "${topic}".
Tone: ${tone}. Length: ${length} (short = ~100 words, medium = ~250 words, long = ~500 words).
Return only the content body, no preamble, no markdown headers.`;
  return askClaude(prompt, 1000);
}

/** Improve/rewrite existing content. */
async function improveContent({ text, instructions = 'Improve clarity, grammar, and flow.' }) {
  const prompt = `Rewrite and improve the following content.
Instructions: ${instructions}

Original content:
"""
${text}
"""

Return only the improved content, no preamble.`;
  return askClaude(prompt, 1200);
}

/** Summarize content and suggest tags. */
async function summarizeContent({ text }) {
  const prompt = `Read the following content and respond ONLY with valid JSON
in this exact shape: {"summary": "...", "tags": ["tag1", "tag2", "tag3"]}.
No markdown fences, no extra text.

Content:
"""
${text}
"""`;
  const raw = await askClaude(prompt, 400);
  const cleaned = raw.replace(/```json|```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    return { summary: raw, tags: [] };
  }
}

module.exports = { generateContent, improveContent, summarizeContent };
