const { GoogleGenAI } = require("@google/genai");

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY is not defined in the backend environment!");
}

// Initialize the Google Gen AI client
const ai = new GoogleGenAI({
  apiKey: apiKey || "",
});

module.exports = ai;
