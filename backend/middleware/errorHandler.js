/**
 * AI-specific error handler middleware.
 * Maps custom/SDK errors to user-friendly messages and correct HTTP status codes.
 */
function handleAiError(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "An unexpected server error occurred.";
  let errorCode = "AI_SERVER_ERROR";

  // Handle specific errors
  if (err.name === "MissingApiKeyError") {
    statusCode = 500;
    message = "Unable to connect to AI: API credentials are not configured.";
    errorCode = "AI_MISSING_API_KEY";
  } else if (err.name === "TimeoutError") {
    statusCode = 504;
    message = "Unable to connect to AI: The request timed out. Please try again.";
    errorCode = "AI_TIMEOUT";
  } else if (err.name === "RateLimitError" || err.status === 429) {
    statusCode = 429;
    message = "API limit exceeded: Rate limit has been reached. Please try again later.";
    errorCode = "AI_RATE_LIMIT";
  } else if (err.name === "GeminiApiError" || err.name === "GroqApiError" || err.message.includes("Groq")) {
    statusCode = err.statusCode || 502;
    message = err.message || "AI Generation failed. Please try again.";
    errorCode = "AI_GENERATION_FAILED";
  } else if (err.status === 400 || err.statusCode === 400) {
    statusCode = 400;
    message = err.message || "Invalid request. Please verify your inputs.";
    errorCode = "AI_BAD_REQUEST";
  }

  if (process.env.NODE_ENV !== "production") {
    console.error("AI Generation Error:", {
      name: err.name,
      message: err.message,
      statusCode: statusCode,
    });
  }

  res.status(statusCode).json({
    success: false,
    message: message,
    errorCode: errorCode,
  });
}

module.exports = handleAiError;
