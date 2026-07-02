const express = require('express');
const router = express.Router();
const { generateContent, improveContent, summarizeContent } = require('../services/aiService');

router.post('/generate', async (req, res) => {
  try {
    const { topic, tone, length } = req.body;
    if (!topic) return res.status(400).json({ error: 'topic is required' });
    const content = await generateContent({ topic, tone, length });
    res.json({ content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/improve', async (req, res) => {
  try {
    const { text, instructions } = req.body;
    if (!text) return res.status(400).json({ error: 'text is required' });
    const content = await improveContent({ text, instructions });
    res.json({ content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/summarize', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'text is required' });
    const result = await summarizeContent({ text });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
