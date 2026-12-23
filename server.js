
import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createHash } from "crypto";

// Load environment variables
dotenv.config();

// Get and clean API key
const apiKey = process.env.GEMINI_API_KEY?.trim();

// Generate safe API key fingerprint
const fingerprint = apiKey
    ? createHash("sha256")
        .update(apiKey)
        .digest("hex")
        .substring(0, 12)
    : "MISSING";

// Display safe diagnostics
console.log("Gemini API Key Diagnostics:", {
    exists: Boolean(apiKey),
    prefix: apiKey ? apiKey.substring(0, 3) : "Missing",
    length: apiKey ? apiKey.length : 0,
    hasExtraSpaces: apiKey !== process.env.GEMINI_API_KEY,
    fingerprint: fingerprint
});

// Create Express application
const app = express();

// Port configuration
const PORT = Number(process.env.PORT) || 3000;

// Middleware
app.use(express.json({ limit: "100kb" }));
app.use(express.static("public"));

// Home route
app.get("/", (req, res) => {
    res.sendFile("index.html", { root: "public" });
});

// Health check route
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "PromptCraft AI server is running."
    });
});

// Gemini AI generation API
app.post("/api/generate", async (req, res) => {
    try {
        const { prompt } = req.body || {};

        // Validate prompt
        if (
            !prompt ||
            typeof prompt !== "string" ||
            !prompt.trim()
        ) {
            return res.status(400).json({
                success: false,
                error: "Please provide a valid prompt."
            });
        }

        // Validate API key
        if (!apiKey) {
            console.error("Gemini API key is missing.");

            return res.status(500).json({
                success: false,
                error: "Gemini API key is not configured."
            });
        }

        console.log("Generating AI response...");

        // Initialize Gemini AI
        const ai = new GoogleGenAI({
            apiKey: apiKey
        });

        // Generate response
        const result = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt.trim()
        });

        const answer = result.text;

        // Validate generated response
        if (!answer) {
            throw new Error("Gemini returned an empty response.");
        }

        console.log("AI response generated successfully!");

        return res.status(200).json({
            success: true,
            answer: answer
        });

    } catch (error) {
        console.error("Gemini API Error:", {
            message: error.message,
            status: error.status,
            code: error.code
        });

        return res.status(500).json({
            success: false,
            error: "Unable to generate AI response. Please try again."
        });
    }
});

// Handle unknown API routes
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        error: "API endpoint not found."
    });
});

// Handle invalid JSON and server errors
app.use((err, req, res, next) => {
    if (
        err instanceof SyntaxError &&
        err.status === 400 &&
        "body" in err
    ) {
        return res.status(400).json({
            success: false,
            error: "Invalid JSON request."
        });
    }

    console.error("Server Error:", err.message);

    return res.status(500).json({
        success: false,
        error: "An unexpected server error occurred."
    });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log("------------------------------------");
    console.log("       PROMPTCRAFT AI STARTED");
    console.log("------------------------------------");
    console.log(`Server running on port: ${PORT}`);
    console.log("Gemini AI integration configured.");
    console.log("Health check: /health");
    console.log("------------------------------------");
});
