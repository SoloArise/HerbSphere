function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Server Error";
  let errorCode = err.errorCode || "INTERNAL_SERVER_ERROR";

  // Mongoose bad ObjectId (CastError)
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Resource not found with id of ${err.value} (Invalid ID format)`;
    errorCode = "MONGODB_CAST_ERROR";
  }

  // Mongoose validation error
  else if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
    errorCode = "MONGODB_VALIDATION_ERROR";
  }

  // Mongoose duplicate key error (code 11000)
  else if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {});
    message = `Duplicate field value entered for field: ${field.join(", ")}`;
    errorCode = "MONGODB_DUPLICATE_KEY";
  }

  // JWT Token Invalid
  else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Auth token is invalid or has been malformed.";
    errorCode = "JWT_INVALID_TOKEN";
  }

  // JWT Token Expired
  else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Auth token has expired. Please authenticate again.";
    errorCode = "JWT_EXPIRED_TOKEN";
  }

  // AI Generation and API specific errors
  else if (
    err.name === "MissingApiKeyError" ||
    err.name === "TimeoutError" ||
    err.name === "RateLimitError" ||
    err.name === "GeminiApiError" ||
    err.errorCode?.startsWith("AI_")
  ) {
    statusCode = err.statusCode || statusCode;
    if (err.name === "MissingApiKeyError") {
      statusCode = 500;
      message = "Unable to connect to AI: Gemini API key is missing.";
      errorCode = "AI_MISSING_API_KEY";
    } else if (err.name === "TimeoutError") {
      statusCode = 504;
      message = "Unable to connect to AI: The request timed out. Please try again.";
      errorCode = "AI_TIMEOUT";
    } else if (err.name === "RateLimitError") {
      statusCode = 429;
      message = "API limit exceeded: Rate limit has been reached. Please try again later.";
      errorCode = "AI_RATE_LIMIT";
    } else {
      statusCode = err.statusCode || 502;
      message = err.message || "Failed to generate content from Gemini API.";
      errorCode = err.errorCode || "AI_GENERATION_FAILED";
    }
  }

  // Route not found
  else if (statusCode === 404) {
    errorCode = "ROUTE_NOT_FOUND";
  }

  // Log error details on the server console for troubleshooting
  if (process.env.NODE_ENV !== "production") {
    console.error(`Error [${err.name || "Error"}]:`, err.message);
    if (statusCode === 500) {
      console.error(err.stack);
    }
  } else {
    // Basic production error logging without stack trace
    console.error(`Production Error [${err.name || "Error"}]: status ${statusCode}, code ${errorCode}, message: ${message}`);
  }

  // Consistent production JSON response - Never exposes err.stack
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "Internal Server Error" : message,
    errorCode: errorCode,
  });
}

module.exports = {
  notFound,
  errorHandler,
};
