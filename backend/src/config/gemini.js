const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

let genAI = null;
if (apiKey && apiKey.trim().length > 0) {
  genAI = new GoogleGenerativeAI(apiKey);
}

function isGeminiConfigured() {
  return !!(genAI && apiKey && apiKey.trim().length > 0);
}

function getGeminiModel() {
  if (!isGeminiConfigured()) {
    return null;
  }
  return genAI.getGenerativeModel({ model: modelName });
}

module.exports = {
  genAI,
  modelName,
  isGeminiConfigured,
  getGeminiModel
};
