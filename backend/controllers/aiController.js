const { generateMarketingContent, generateAssistantChat } = require("../services/aiService");

/**
 * Controller to generate AI marketing content for a product.
 * POST /api/ai/generate-content
 */
async function generateContentController(req, res, next) {
  try {
    const { productName, ingredients, benefits, targetAudience, tone } = req.body;

    const content = await generateMarketingContent({
      productName,
      ingredients,
      benefits,
      targetAudience,
      tone,
    });

    res.status(200).json({
      success: true,
      data: content,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Controller for Assistant Chatbot
 * POST /api/ai/assistant-chat
 */
async function assistantChatController(req, res, next) {
  try {
    const { message, history } = req.body;
    if (!message || typeof message !== "string") {
      return res.status(400).json({ success: false, message: "Message is required" });
    }

    const reply = await generateAssistantChat(message, history || []);
    res.status(200).json({
      success: true,
      reply,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  generateContentController,
  assistantChatController,
};
