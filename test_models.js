
import fs from 'fs';

import 'dotenv/config';

async function listModels() {
  const API_KEY = process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || "";
  if (!API_KEY) {
    throw new Error("Missing GEMINI API key. Set VITE_GEMINI_API_KEY (or GEMINI_API_KEY) in .env.");
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    fs.writeFileSync('models.json', JSON.stringify(data, null, 2));
    console.log("Saved to models.json");
  } catch (error) {
    console.error("Error fetching models:", error);
  }
}

listModels();
