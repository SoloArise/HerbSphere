const express = require("express");
const { body } = require("express-validator");
const { generateContentController, assistantChatController } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");
const { validateRequest } = require("../middleware/validationMiddleware");
const handleAiError = require("../middleware/errorHandler");

const router = express.Router();

// Assistant chat route (accessible globally)
router.post("/assistant-chat", assistantChatController);

// Apply auth middleware to protect content generation routes
router.use(protect);

router.post(
  "/generate-content",
  [
    body("productName")
      .trim()
      .notEmpty()
      .withMessage("Product Name is required")
      .isLength({ max: 100 })
      .withMessage("Product Name cannot exceed 100 characters"),
    body("ingredients")
      .trim()
      .notEmpty()
      .withMessage("Ingredients are required")
      .isLength({ max: 500 })
      .withMessage("Ingredients list cannot exceed 500 characters"),
    body("benefits")
      .trim()
      .notEmpty()
      .withMessage("Benefits are required")
      .isLength({ max: 500 })
      .withMessage("Benefits cannot exceed 500 characters"),
    body("targetAudience")
      .trim()
      .notEmpty()
      .withMessage("Target Audience is required")
      .isLength({ max: 100 })
      .withMessage("Target Audience cannot exceed 100 characters"),
    body("tone")
      .trim()
      .notEmpty()
      .withMessage("Brand Tone is required")
      .isLength({ max: 50 })
      .withMessage("Brand Tone cannot exceed 50 characters"),
  ],
  validateRequest,
  generateContentController
);

// AI router-specific error handler
router.use(handleAiError);

module.exports = router;
