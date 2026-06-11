const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 8080;
const API_SECRET = process.env.API_SECRET;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Middleware to validate x-api-secret header
app.use((req, res, next) => {
  // Exclude health endpoint from secret check
  if (req.path === '/health') {
    return next();
  }

  const clientSecret = req.headers['x-api-secret'];
  if (!API_SECRET || clientSecret !== API_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});

// POST /generate
app.post('/generate', async (req, res, next) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    if (!GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY environment variable is not configured.');
    }

    // Initialize Gemini SDK
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Generate content stream
    const result = await model.generateContentStream(prompt);

    // Set streaming headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Stream the chunks back to the client
    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      res.write(chunkText);
    }
    res.end();
  } catch (error) {
    next(error);
  }
});

// GET /health
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Gemini Service Error:', err);
  res.status(500).json({ error: 'Generation failed' });
});

app.listen(PORT, () => {
  console.log(`Gemini microservice listening on port ${PORT}`);
});
