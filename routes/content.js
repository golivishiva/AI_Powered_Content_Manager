const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
const DATA_FILE = path.join(__dirname, '..', 'data', 'content.json');

function readContent() {
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return raw.trim() ? JSON.parse(raw) : [];
}

function writeContent(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
}

// GET all content
router.get('/', (req, res) => {
  const items = readContent();
  res.json(items);
});

// GET single item
router.get('/:id', (req, res) => {
  const items = readContent();
  const item = items.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Content not found' });
  res.json(item);
});

// CREATE
router.post('/', (req, res) => {
  const { title, body, category = 'General', status = 'draft', tags = [] } = req.body;
  if (!title || !body) {
    return res.status(400).json({ error: 'title and body are required' });
  }
  const items = readContent();
  const newItem = {
    id: uuidv4(),
    title,
    body,
    category,
    status,
    tags,
    summary: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  items.unshift(newItem);
  writeContent(items);
  res.status(201).json(newItem);
});

// UPDATE
router.put('/:id', (req, res) => {
  const items = readContent();
  const idx = items.findIndex((i) => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Content not found' });

  items[idx] = {
    ...items[idx],
    ...req.body,
    updatedAt: new Date().toISOString(),
  };
  writeContent(items);
  res.json(items[idx]);
});

// DELETE
router.delete('/:id', (req, res) => {
  const items = readContent();
  const filtered = items.filter((i) => i.id !== req.params.id);
  if (filtered.length === items.length) {
    return res.status(404).json({ error: 'Content not found' });
  }
  writeContent(filtered);
  res.json({ success: true });
});

module.exports = router;
