/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes FIRST
  app.post("/api/chat", async (req, res) => {
    try {
      const { prompt, history } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
        return res.json({
          reply: "I would be happy to help you, but the **GEMINI_API_KEY** is not configured. Please add your Gemini API Key in the **Settings > Secrets** panel in AI Studio to unlock my AI tutor capabilities! \n\nIn the meantime, feel free to use all the built-in offline calculators and student tools."
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Format previous history for Gemini's structured chat format
      const contents = [];
      if (history && Array.isArray(history)) {
        for (const msg of history) {
          contents.push({
            role: msg.sender === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
          });
        }
      }

      // Add the current user prompt
      contents.push({
        role: 'user',
        parts: [{ text: prompt }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: "You are an expert Chartered Accountant (CA) tutor and financial guide named 'Mission CA Companion'. Your role is to help CA students master accounting, Indian taxation (Income Tax, TDS, GST, Reverse GST), corporate laws, auditing, cost accounting, and financial management. You explain concepts clearly, provide step-by-step calculations with formulas, list relevant section codes of the Income Tax Act, and offer professional study tips. Always reply in a structured, neat markdown format. If the user mentions calculation results, verify their mathematical and conceptual correctness. Keep explanations engaging, professional, and directly useful for CA Foundation, Intermediate, and Final exams.",
          temperature: 0.7,
        }
      });

      const reply = response.text || "I was unable to formulate a response at this moment. Please try again.";
      return res.json({ reply });
    } catch (error: any) {
      console.error("Gemini API Error in /api/chat:", error);
      return res.status(500).json({
        error: "Internal Server Error",
        details: error?.message || String(error)
      });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy" });
  });

  // Vite Integration
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mission CA backend running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
