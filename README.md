# 🧠 AI Content Manager

A simple full-stack content management app with AI-powered writing features, built with **Node.js/Express** on the backend and vanilla **HTML/CSS/JS** on the frontend. AI features are powered by the **Claude API**.

## Features

- ✅ Create, view, edit, and delete content items
- ✅ Organize by category and status (draft/published)
- ✅ Search and filter your content
- ✨ **AI Generate** — write a new draft from just a topic
- 🪄 **AI Improve** — rewrite/polish existing content
- 📝 **AI Summarize + Tags** — auto-generate a summary and tags
- 💾 Simple JSON file storage (no database setup required)

## Project Structure

```
ai-content-manager/
├── server.js              # Express server entrypoint
├── routes/
│   ├── content.js         # CRUD routes for content
│   └── ai.js               # AI feature routes
├── services/
│   └── aiService.js        # Claude API integration
├── data/
│   └── content.json        # JSON storage (auto-updated)
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .env.example
├── package.json
└── README.md
```

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure your API key
Copy the example env file and add your Anthropic API key:
```bash
cp .env.example .env
```
Then edit `.env`:
```
ANTHROPIC_API_KEY=your_key_here
PORT=5000
```
Get a key at https://console.anthropic.com/

### 3. Run the app
```bash
npm start
```
Visit **http://localhost:5000** in your browser.

For auto-reload during development:
```bash
npm run dev
```

## Pushing to GitHub

```bash
git init
git add .
git commit -m "Initial commit: AI Content Manager"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

> `.env` is already excluded via `.gitignore` so your API key won't be committed.

## Notes

- Storage is a flat JSON file (`data/content.json`) — great for demos and small projects. Swap in a real database (MongoDB, PostgreSQL, etc.) if you need multi-user or production-scale storage.
- The AI model used is `claude-sonnet-4-6` — you can change this in `services/aiService.js`.

## License

MIT — free to use and modify.
