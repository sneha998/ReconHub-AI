require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const connectDB = require("./src/db/db");
const routes = require("./src/routes/routes");

const app = express();

connectDB();

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: (process.env.CLIENT_URL || "https://recon-hub-ai.vercel.app").replace(/\/$/, ""),
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use("/api", routes);

app.get("/", (req, res) => {
  res.json({
    name: "ReconHub AI API",
    status: "online",
    version: "1.0.0-stable",
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found", errorCode: "NOT_FOUND" });
});

app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
    errorCode: err.code || "INTERNAL_ERROR",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`ReconHub API listening on port ${PORT}`);
});