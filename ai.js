export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { action, text } = req.body;
  if (!text || !action) return res.status(400).json({ error: 'Missing text or action' });

  const prompts = {
    summarize: `Summarize this text in 3-5 sentences:\n\n${text}`,
    explain:   `List and explain the difficult words in this text simply:\n\n${text}`,
    chapters:  `Divide this text into chapters with a short title for each:\n\n${text}`,
    translate: `Translate this text to Arabic:\n\n${text}`
  };

  const prompt = prompts[action];
  if (!prompt) return res.status(400).json({ error: 'Invalid action' });

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    if (!response.ok) {
      const err = await response.text();
      return res.status(response.status).json({ error: err });
    }

    const data = await response.json();
    const result = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No result';
    res.status(200).json({ result });

  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
