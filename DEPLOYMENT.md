# Deployment — Code Review Bot

## Deploy to Railway (Recommended)

1. Push code to GitHub
2. https://railway.app → New Project → Deploy from GitHub repo
3. Environment variables:
   - `GROQ_API_KEY` OR `OPENAI_API_KEY`
   - `PORT=3000`
4. Auto-deploys. Get `.railway.app` URL.

## Local Development
```bash
cp .env.example .env
npm install
npm start
```

## Why Railway?
Express server needed for AI-powered code analysis (API keys must stay server-side).
