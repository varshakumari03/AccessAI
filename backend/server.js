import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

import { scanWebsite } from "./src/scanner.js";
import Scan from "./src/models/Scan.js";
import { getRecommendation } from "./src/ai.js";
import { assertSafePublicUrl } from "./src/urlSafety.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  })
);

app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "not connected",
  });
});

// Website accessibility scan
app.post("/api/scan", async (req, res) => {
  try {
    const { url } = req.body || {};

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        message: "Please provide a valid website URL.",
      });
    }

    // IMPORTANT FIX: await added here
    const normalizedUrl = await assertSafePublicUrl(url);

    // Playwright receives a URL string
    const result = await scanWebsite(normalizedUrl);

    // Save scan if MongoDB is connected
    if (mongoose.connection.readyState === 1) {
      const saved = await Scan.create(result);
      result.id = saved._id.toString();
    }

    return res.json(result);

  } catch (error) {
    console.error("Scan error:", error);

    return res.status(400).json({
      message: error.message || "Unable to scan this website.",
    });
  }
});

// AI recommendation
app.post("/api/recommendation", async (req, res) => {
  try {
    const { issue, pageUrl } = req.body || {};

    if (!issue || !issue.id) {
      return res.status(400).json({
        message: "An accessibility issue is required.",
      });
    }

    const recommendation = await getRecommendation(
      issue,
      pageUrl || ""
    );

    return res.json(recommendation);

  } catch (error) {
    console.error("Recommendation error:", error);

    return res.status(500).json({
      message:
        error.message || "Could not generate recommendation.",
    });
  }
});

// Recent scan history
app.get("/api/scans", async (_req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        scans: [],
        persistence: false,
      });
    }

    const scans = await Scan.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return res.json({
      scans,
      persistence: true,
    });

  } catch (error) {
    console.error("History error:", error);

    return res.status(500).json({
      message: "Unable to load scan history.",
    });
  }
});

// MongoDB connection
const port = process.env.PORT || 5000;

if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => {
      console.log("MongoDB connected successfully");
    })
    .catch((error) => {
      console.warn(
        "MongoDB unavailable; scan history disabled:",
        error.message
      );
    });
}

app.listen(port, () => {
  console.log(
    `AccessAI API running at http://localhost:${port}`
  );
});
