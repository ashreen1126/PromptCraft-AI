
import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Gemini AI
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Middleware
app.use(express.json({ limit: "100kb" }));
app.use(express.static("public"));

// Home route
app.get("/", (req, res) => {
    res.sendFile("index.html", { root: "public" });
});

// Gemini AI generation API
app.post("/api/generate", async (req, res) => {

    try {

        const { prompt } = req.body;

        // Validate prompt
        if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
            return res.status(400).json({
                success: false,
                error: "Please provide a valid prompt."
            });
        }

        // Validate API key
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({
                success: false,
                error: "Gemini API key is missing. Please check your .env file."
            });
        }

        console.log("Generating AI response...");

        // Send prompt to Gemini
        const result = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        const answer = result.text;

        if (!answer) {
            throw new Error("Gemini returned an empty response.");
        }

        console.log("AI response generated successfully!");

        // Send response to frontend
        return res.json({
            success: true,
            answer: answer
        });

    } catch (error) {

        console.error("Gemini API Error:", error.message);

        return res.status(500).json({
            success: false,
            error: error.message || "Unable to generate AI response."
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

// Start server
app.listen(PORT, () => {

    console.log("------------------------------------");
    console.log("       PROMPTCRAFT AI STARTED");
    console.log("------------------------------------");
    console.log(`Website: http://localhost:${PORT}`);
    console.log("Gemini AI integration configured.");
    console.log("------------------------------------");

});
