const express = require('express');
const path = require('path');
const OpenAI = require('openai');

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname)));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || undefined
});

app.post('/api/review', async (req, res) => {
  try {
    let { code, language } = req.body;
    if (!code) return res.status(400).json({ error: 'No code provided' });

    code = code.slice(0, 8000);

    const prompt = `You are an expert code reviewer. Review this ${language} code and return ONLY valid JSON (no markdown fences):
{
  "summary": "brief overall summary",
  "score": <number 0-100>,
  "issues": [{"line": <number>, "severity": "critical|warning|suggestion", "category": "bug|security|performance|style", "description": "what's wrong", "fix": "how to fix"}],
  "positives": ["good thing 1", "good thing 2"]
}

Sort issues by severity (critical first). Be specific with line numbers.

Code:
\`\`\`${language}
${code}
\`\`\``;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3
    });

    const text = completion.choices[0].message.content.trim();
    const json = JSON.parse(text.replace(/```json?\n?/g, '').replace(/```/g, ''));
    res.json(json);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Review failed: ' + err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
