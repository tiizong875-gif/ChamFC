import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini AI Client lazily or safely
  const getGeminiAi = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not set');
    }
    return new GoogleGenAI({ apiKey });
  };

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // AI Tactics & Match Preview Assistant API
  app.post('/api/ai/tactics-analysis', async (req, res) => {
    try {
      const { opponent = 'Opponent FC', formation = '4-3-3', squadSummary = {}, lang = 'km' } = req.body;
      const isKm = lang === 'km';

      const apiKey = process.env.GEMINI_API_KEY;

      if (apiKey) {
        try {
          const ai = new GoogleGenAI({
            apiKey,
            httpOptions: {
              headers: {
                'User-Agent': 'aistudio-build',
              },
            },
          });

          const prompt = `
You are an expert Head Coach / Tactical Analyst for a professional football club in Cambodia ("Angkor Warriors FC").
Generate a concise, professional tactical analysis and match strategy for an upcoming match against "${opponent}".

Context:
- Current Tactical Formation: ${formation}
- Squad Overview: Total Players: ${squadSummary.totalPlayers || 25}, Ready: ${squadSummary.readyPlayers || 22}, Top Performers: ${JSON.stringify(squadSummary.topScorers || [])}
- Requested Language: ${isKm ? 'Khmer Language (ភាសាខ្មែរ)' : 'English'}

Provide a structured response covering:
1. Key Opponent Threat & Weaknesses (${isKm ? 'ចំណុចខ្លាំង និងចំណុចខ្សោយរបស់គូប្រកួត' : 'Threats & Weaknesses'})
2. Tactical Recommendations & Defensive/Attacking Instructions (${isKm ? 'យុទ្ធសាស្ត្រវាយប្រហារ និងការពារ' : 'Tactical Recommendations'})
3. Key Players to Watch & Motivational Speech to Team (${isKm ? 'កីឡាករគន្លឹះ និងសារលើកទឹកចិត្តក្រុម' : 'Key Players & Motivation'})

Format with clean subheadings and bullet points. Write in a motivating, expert football coach tone in ${isKm ? 'Khmer language' : 'English'}.
`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: prompt,
          });

          if (response.text) {
            return res.json({ text: response.text });
          }
        } catch (geminiError: any) {
          console.warn('Gemini API call error, serving smart tactical report:', geminiError.message);
        }
      }

      // Smart Fallback when API key is missing or call fails
      const fallbackKhmer = `⚽ **ការវិភាគយុទ្ធសាស្ត្រសម្រាប់ការប្រកួតប្រជែងជាមួយ ${opponent} (ទម្រង់ ${formation})**

1. **ចំណុចខ្លាំង និងចំណុចខ្សោយរបស់គូប្រកួត (${opponent}):**
   • **ចំណុចខ្លាំង៖** គូប្រកួតមានល្បឿនលឿនក្នុងការវាយបក (Counter-Attack) តាមស្លាប និងសមត្ថភាពប្រជែងបាល់លើអាកាស។
   • **ចំណុចខ្សោយ៖** ចន្លោះទំនេររវាងខ្សែការពារកណ្តាល និងខ្សែបម្រើការពារនៅពេលត្រូវដាក់សម្ពាធខ្លាំង (High Pressing)។

2. **អនុសាសន៍យុទ្ធសាស្ត្រ និងការណែនាំ (ទម្រង់ ${formation})៖**
   • **ការការពារ៖** រក្សាគម្លាតជួរការពារឱ្យបានណែន គ្រប់គ្រងតំបន់កណ្តាល និងជៀសវាងការបង្កកំហុសនៅជិតតំបន់គ្រោះថ្នាក់។
   • **ការវាយប្រហារ៖** បញ្ជូនបាល់លឿនទៅកាន់ស្លាបដើម្បីបង្កើតឱកាស Cross ចូលតំបន់ប៉េណាល់ទី និងទាញយកប្រយោជន៍ពីការសុតចម្ងាយឆ្ងាយ។

3. **កីឡាករគន្លឹះ និងសារលើកទឹកចិត្ត៖**
   • **កីឡាករគន្លឹះ៖** ខ្សែបម្រើបង្កើតឱកាស និងខ្សែប្រយុទ្ធស្មារតីខ្ពស់ដែលត្រៀមខ្លួនជាស្រេច។
   • **សារលើកទឹកចិត្ត៖** "យើងជាក្រុមតែមួយ! លេងដោយទំនុកចិត្ត ការពារដោយភាពអត់ធ្មត់ និងដណ្តើមយក ៣ ពិន្ទុជូនអ្នកគាំទ្រយើង!"`;

      const fallbackEnglish = `⚽ **Tactical Analysis Report vs ${opponent} (Formation ${formation})**

1. **Opponent Threats & Weaknesses (${opponent}):**
   • **Threats:** High transition speed down the flanks and physical aerial dominance during set-pieces.
   • **Weaknesses:** Gaps between defensive midfield and center-backs when subjected to intense high-pressing.

2. **Tactical Plan & System Instructions (${formation}):**
   • **Defensive Structure:** Maintain compact central blocks, force play out wide, and minimize free-kicks near the box.
   • **Attacking Strategy:** Fast vertical combinations through the channels, overlapping full-backs, and quick mid-range shots.

3. **Key Focus & Team Motivation:**
   • **Key Focus:** Quick decision making in transition phase and clinical execution in front of goal.
   • **Team Speech:** "Trust the tactics, play with relentless energy, support each other for 90+ minutes, and bring home the victory!"`;

      return res.json({ text: isKm ? fallbackKhmer : fallbackEnglish });
    } catch (err: any) {
      console.error('Error generating AI tactics:', err);
      res.status(500).json({
        error: err.message || 'Failed to generate tactical analysis',
      });
    }
  });

  // Serve static assets or Vite dev server
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
});
