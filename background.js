import { CONFIG } from './config.js';

const GEMINI_API_KEY = CONFIG.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CHECK_ANGER') {
    console.log('[BACKGROUND] 📤 Checking anger for:', message.text);
    
    fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Analyze this message for angry/aggressive tone. Reply with ONLY: {"angry": true} or {"angry": false}\n\nMessage: "${message.text}"`
          }]
        }]
      })
    })
    .then(res => res.json())
    .then(result => {
      const raw = result.candidates?.[0]?.content?.parts?.[0]?.text;
      console.log('[BACKGROUND] 📥 Gemini response:', raw);
      
      if (!raw) {
        sendResponse({ angry: false });
        return;
      }
      
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
      console.log('[BACKGROUND] ✅ Parsed result:', parsed);
      sendResponse({ angry: parsed.angry ?? false });
    })
    .catch(err => {
      console.error('[BACKGROUND] ❌ Error:', err);
      sendResponse({ angry: false });
    });

    return true;
  }
});