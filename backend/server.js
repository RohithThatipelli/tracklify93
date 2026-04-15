const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

// ── Middleware ──
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
  credentials: true
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ── DB Connect ──
connectDB();

// ── Health check ──
app.get("/", (req, res) => {
  res.json({
    status: "✅ Tracklify API running",
    version: "1.0.0",
    timestamp: new Date().toISOString()
  });
});

// ── API Routes ──
app.use("/api", require("./routes/auth"));
app.use("/api", require("./routes/project"));
app.use("/api", require("./routes/time"));
app.use("/api", require("./routes/invoice"));
app.use("/api", require("./routes/payment"));
app.use("/api", require("./routes/client"));
app.use("/api", require("./routes/notification"));

// ── 404 handler ──
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
});

// ── Global error handler ──
app.use((err, req, res, next) => {
  console.error("Server Error:", err.stack);
  res.status(500).json({ message: "Internal server error", error: err.message });
});

// ── Start server ──
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📁 Environment: ${process.env.NODE_ENV || "development"}`);
});