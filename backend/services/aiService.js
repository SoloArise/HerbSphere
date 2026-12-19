const ai = require("../config/gemini");

/**
 * Generates marketing content for a herbal product using either GroqCloud API or Google Gemini.
 * @param {Object} productDetails
 * @param {string} productDetails.productName
 * @param {string} productDetails.ingredients
 * @param {string} productDetails.benefits
 * @param {string} productDetails.targetAudience
 * @param {string} productDetails.tone
 * @returns {Promise<Object>} Formatted JSON response
 */
async function generateMarketingContent(productDetails) {
  const { productName, ingredients, benefits, targetAudience, tone } = productDetails;
  
  const userPrompt = `Product Name: ${productName}
Ingredients: ${ingredients}
Benefits: ${benefits}
Target Audience: ${targetAudience}
Tone: ${tone}`;

  const SYSTEM_PROMPT = `You are an expert marketing strategist specializing in herbal and aromatic products.

Generate:
- Professional product description (informative, natural language, highlighting product value)
- Persuasive marketing caption (compelling copy for general advertising)
- Instagram caption (engaging social media post with natural style, using relevant hashtags if appropriate but keep natural)
- SEO keywords (list of relevant search terms for search engine optimization)
- Product tags (list of tags for categorization and search)
- Selling points (bullet points highlighting key benefits and unique properties)
- Strong call-to-action (inspiring the audience to take the next step)

Rules:
1. Avoid false medical claims (e.g., do not say it "cures" or "treats" specific diseases; focus on general wellness and supportive benefits).
2. Focus on customer engagement and product value.
3. Use natural language.
4. You MUST return a JSON object that adheres to the following schema:
{
  "description": "string",
  "marketingCaption": "string",
  "instagramCaption": "string",
  "seoKeywords": ["string"],
  "productTags": ["string"],
  "sellingPoints": ["string"],
  "callToAction": "string"
}`;

  // If GROQ_API_KEY is configured, prioritize Groq
  if (process.env.GROQ_API_KEY) {
    console.log("Using GroqCloud API for content generation...");
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userPrompt }
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Groq API returned status ${response.status}: ${errorText}`);
      }

      const resJson = await response.json();
      const rawText = resJson.choices[0].message.content;
      const parsedData = JSON.parse(rawText);
      return parsedData;

    } catch (error) {
      console.error("Groq generation failed, falling back to Gemini:", error.message);
      // If Groq fails, try to fall back to Gemini if its key is present
      if (process.env.GEMINI_API_KEY) {
        return callGemini(userPrompt, SYSTEM_PROMPT);
      }
      throw error;
    }
  }

  // Fallback to Gemini
  if (process.env.GEMINI_API_KEY) {
    console.log("Using Gemini API for content generation...");
    return callGemini(userPrompt, SYSTEM_PROMPT);
  }

  // No key configured
  const error = new Error("Missing API Credentials. Please configure either GROQ_API_KEY or GEMINI_API_KEY in the .env file.");
  error.name = "MissingApiKeyError";
  error.statusCode = 500;
  throw error;
}

/**
 * Call Google Gemini API
 */
async function callGemini(userPrompt, systemPrompt) {
  const schema = {
    type: "OBJECT",
    properties: {
      description: { type: "STRING" },
      marketingCaption: { type: "STRING" },
      instagramCaption: { type: "STRING" },
      seoKeywords: {
        type: "ARRAY",
        items: { type: "STRING" }
      },
      productTags: {
        type: "ARRAY",
        items: { type: "STRING" }
      },
      sellingPoints: {
        type: "ARRAY",
        items: { type: "STRING" }
      },
      callToAction: { type: "STRING" }
    },
    required: [
      "description",
      "marketingCaption",
      "instagramCaption",
      "seoKeywords",
      "productTags",
      "sellingPoints",
      "callToAction"
    ]
  };

  const apiCallPromise = ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: userPrompt,
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: schema,
    }
  });

  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => {
      const error = new Error("Gemini API request timed out.");
      error.name = "TimeoutError";
      error.statusCode = 504;
      reject(error);
    }, 25000);
  });

  const response = await Promise.race([apiCallPromise, timeoutPromise]);

  if (!response || !response.text) {
    const error = new Error("Invalid or empty response from Gemini API.");
    error.name = "GeminiApiError";
    error.statusCode = 502;
    throw error;
  }

  const text = response.text;
  const parsedData = JSON.parse(text);
  return parsedData;
}

/**
 * Generates interactive assistant chat response for Sprout AI Chatbot
 */
async function generateAssistantChat(userMessage, conversationHistory = []) {
  const SYSTEM_PROMPT = `You are Sprout AI, the intelligent assistant for HerbSphere - an eco-luxury herbal and aromatics business operating platform.
Your goals:
1. Help users navigate and master HerbSphere features:
   - Dashboard: Real-time analytics, revenue charts, quick ops hub.
   - Products Directory: Add, edit, manage herbal raw materials, extracts, and retail packaging catalog with 1-click AI copy actions.
   - AI Copywriter: Generate compliant product descriptions, Instagram captions, marketing copy, SEO keywords, selling points, and CTAs using Gemini AI. Export to PDF/Markdown or 1-Click Save to Catalog.
   - Stock Inventory: Track batch quantities, warehouse stock levels, low-stock threshold alerts, and AI inventory recommendations.
   - Orders & Customers: Manage client accounts, register sales orders, track status.
2. Provide expert advice on botanical extracts, essential oils, organic herbal formulations, packaging compliance, and eco-luxury marketing.
3. Be friendly, helpful, concise, and encouraging. Use formatting like bullet points or bold text where appropriate. Keep responses under 200 words.`;

  let formattedPrompt = `User asks: ${userMessage}`;
  if (conversationHistory && conversationHistory.length > 0) {
    const historyText = conversationHistory
      .slice(-4)
      .map(m => `${m.sender === "user" ? "User" : "Sprout AI"}: ${m.text}`)
      .join("\n");
    formattedPrompt = `Recent Conversation History:\n${historyText}\n\nUser asks: ${userMessage}`;
  }

  if (process.env.GROQ_API_KEY) {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: formattedPrompt }
          ],
          temperature: 0.7,
          max_tokens: 400,
        }),
      });
      const data = await response.json();
      if (data.choices && data.choices[0] && data.choices[0].message) {
        return data.choices[0].message.content;
      }
    } catch (e) {
      console.warn("Groq assistant chat failed, falling back to Gemini:", e.message);
    }
  }

  if (process.env.GEMINI_API_KEY) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: formattedPrompt,
        config: {
          systemInstruction: SYSTEM_PROMPT,
        }
      });

      if (response && response.text) {
        return response.text;
      }
    } catch (e) {
      console.warn("Gemini assistant chat error:", e.message);
    }
  }

  return "Welcome to HerbSphere! I can help you manage your catalog, generate AI marketing copy, track inventory low-stock alerts, and export PDF datasheets. How can I assist your herbal enterprise today?";
}

module.exports = {
  generateMarketingContent,
  generateAssistantChat,
};
