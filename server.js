require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const contentRoutes = require('./routes/content');
const aiRoutes = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// API routes
app.use('/api/content', contentRoutes);
app.use('/api/ai', aiRoutes);

// Serve frontend
app.use(express.static(path.join(__dirname, 'public')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`AI Content Manager running at http://localhost:${PORT}`);
});
