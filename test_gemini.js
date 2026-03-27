
import { GoogleGenerativeAI } from "@google/generative-ai";

import 'dotenv/config';

const API_KEY = process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || "";
if (!API_KEY) {
  console.error("Missing GEMINI API key. Set VITE_GEMINI_API_KEY (or GEMINI_API_KEY) in .env.");
  process.exit(1);
}
const genAI = new GoogleGenerativeAI(API_KEY);

async function testModel(modelName) {
  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    await model.generateContent("Say 'hello'");
    console.log(`Success with ${modelName}`);
  } catch (err) {
    console.error(`Error with ${modelName}:`, err.message);
  }
}

async function run() {
  await testModel("gemini-1.5-flash");
  await testModel("gemini-1.5-flash-latest");
  await testModel("gemini-2.0-flash");
  await testModel("gemini-pro");
}

run();
