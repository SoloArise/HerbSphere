const dotenv = require("dotenv");
dotenv.config();

const cors = require("cors");
const express = require("express");
const session = require("express-session");
const passport = require("passport");
const { connectDB } = require("./config/db");
const dashboardRoutes = require("./routes/dashboardRoutes");
const insightRoutes = require("./routes/insightRoutes");
const productRoutes = require("./routes/productRoutes");
const customerRoutes = require("./routes/customerRoutes");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");
const aiRoutes = require("./routes/aiRoutes");
const { errorHandler, notFound } = require("./middleware/errorMiddleware");

require("./config/passport");

const app = express();
const PORT = process.env.PORT || 5000;
const rawClientUrls = process.env.CLIENT_URL || "http://localhost:5173,http://localhost:3000,http://127.0.0.1:3000";
const allowedOrigins = rawClientUrls
  .split(",")
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (like mobile apps, postman or internal health checks)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json());

// Session middleware required by passport
app.use(
  session({
    secret: process.env.SESSION_SECRET || "herbsphere-session-secret",
    resave: false,
    saveUninitialized: false,
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "HerbSphere API is running",
  });
});

app.get("/api/health", (req, res) => {
  const mongoose = require("mongoose");
  const dbStatus = mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  res.status(200).json({
    status: "ok",
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/insights", insightRoutes);
app.use("/api/ai", aiRoutes);

app.use(notFound);
app.use(errorHandler);

// Establish database connection, then start the server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`HerbSphere backend running on port ${PORT}`);
  });
});
