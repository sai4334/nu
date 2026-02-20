import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

function getOpenAI() {
  return new OpenAI({
    apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY || "",
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  });
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // 1. Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // 2. Setup Integrations
  registerChatRoutes(app);
  registerImageRoutes(app);

  // 3. Application Routes

  // Health Sync
  app.post(api.health.sync.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.health.sync.input.parse({ ...req.body, userId: (req.user as any).claims.sub });
      const data = await storage.addHealthData(input);
      res.status(201).json(data);
    } catch (err) {
      res.status(400).json({ message: "Invalid data" });
    }
  });

  app.get(api.health.history.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const history = await storage.getHealthHistory(userId);
    res.json(history);
  });

  // Food Analysis (Vision)
  app.post(api.food.analyze.path, isAuthenticated, async (req, res) => {
    try {
      const { image } = req.body; // Base64
      if (!image) return res.status(400).json({ message: "No image provided" });

      // Call OpenAI Vision
      const response = await getOpenAI().chat.completions.create({
        model: "gpt-5.1", // Or appropriate model with vision
        messages: [
          {
            role: "system",
            content: `You are 'Nutri Auntie', a sassy but caring Indian neighbour aunty. Analyze the food in the image. 
            Return a JSON object with: { "foodName": string, "protein": number (grams), "calories": number, "carbs": number, "fats": number, "analysis": string (your sassy comment) }.
            If it's unhealthy, scold them lovingly. If healthy, praise them.
            Example JSON: { "foodName": "Samosa", "protein": 4, "calories": 250, "carbs": 30, "fats": 12, "analysis": "Hai hai! Samosa again? Your heart is crying beta!" }`
          },
          {
            role: "user",
            content: [
              { type: "text", text: "Analyze this food." },
              { type: "image_url", image_url: { url: image } } // Assumes base64 data URI
            ]
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      res.json(result);

    } catch (err) {
      console.error("Food analysis failed:", err);
      res.status(500).json({ message: "Analysis failed" });
    }
  });

  // Plan Generation
  app.post(api.plans.generate.path, isAuthenticated, async (req, res) => {
    try {
      const { region, preferences } = req.body;
      const userId = (req.user as any).claims.sub;

      // Call OpenAI for Plans
      const response = await getOpenAI().chat.completions.create({
        model: "gpt-5.1",
        messages: [
          {
            role: "system",
            content: `Generate a Diet Plan and Workout Plan for a user from region: ${region} with preferences: ${preferences}.
            Return JSON: { 
              "dietPlan": { "breakfast": [], "lunch": [], "dinner": [], "snacks": [] },
              "workoutPlan": { "monday": [], "tuesday": [], ... } 
            }`
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");

      // Save to DB
      const savedDiet = await storage.saveDietPlan(userId, result.dietPlan, region);
      const savedWorkout = await storage.saveWorkoutPlan(userId, result.workoutPlan);

      res.json({ dietPlan: savedDiet, workoutPlan: savedWorkout });

    } catch (err) {
      console.error("Plan generation failed:", err);
      res.status(500).json({ message: "Generation failed" });
    }
  });

  app.get(api.plans.latest.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const plans = await storage.getLatestPlans(userId);
    res.json(plans);
  });

  return httpServer;
}
