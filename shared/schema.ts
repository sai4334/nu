import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

// Export Auth & Chat models so they are available
export * from "./models/auth";
export * from "./models/chat";

// === HEALTH DATA ===
export const healthData = pgTable("health_data", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  heartRate: integer("heart_rate").notNull(), // bpm
  steps: integer("steps").notNull(),
  bloodOxygen: integer("blood_oxygen"), // optional context
  timestamp: timestamp("timestamp").defaultNow(),
});

// === FOOD LOGS ===
export const foodLogs = pgTable("food_logs", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  foodName: text("food_name").notNull(),
  protein: integer("protein"), // grams
  calories: integer("calories"), // kcal
  carbs: integer("carbs"), // grams
  fats: integer("fats"), // grams
  imageUrl: text("image_url"), // URL or base64 (if small)
  aiAnalysis: jsonb("ai_analysis"), // Full JSON response from AI
  timestamp: timestamp("timestamp").defaultNow(),
});

// === DIET PLANS ===
export const dietPlans = pgTable("diet_plans", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  planData: jsonb("plan_data").notNull(), // Structure: { breakfast: [], lunch: [], ... }
  region: text("region").notNull(), // e.g., "North Indian", "Mediterranean"
  createdAt: timestamp("created_at").defaultNow(),
});

// === WORKOUT PLANS ===
export const workoutPlans = pgTable("workout_plans", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  planData: jsonb("plan_data").notNull(), // Structure: { day1: [], day2: [], ... }
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===
export const healthDataRelations = relations(healthData, ({ one }) => ({
  user: one(users, {
    fields: [healthData.userId],
    references: [users.id],
  }),
}));

export const foodLogsRelations = relations(foodLogs, ({ one }) => ({
  user: one(users, {
    fields: [foodLogs.userId],
    references: [users.id],
  }),
}));

// === ZOD SCHEMAS ===
export const insertHealthDataSchema = createInsertSchema(healthData).omit({ id: true, timestamp: true });
export const insertFoodLogSchema = createInsertSchema(foodLogs).omit({ id: true, timestamp: true, aiAnalysis: true });
export const insertDietPlanSchema = createInsertSchema(dietPlans).omit({ id: true, createdAt: true });

// === EXPLICIT API TYPES ===
export type HealthData = typeof healthData.$inferSelect;
export type InsertHealthData = z.infer<typeof insertHealthDataSchema>;

export type FoodLog = typeof foodLogs.$inferSelect;
export type InsertFoodLog = z.infer<typeof insertFoodLogSchema>;

export type DietPlan = typeof dietPlans.$inferSelect;
export type WorkoutPlan = typeof workoutPlans.$inferSelect;

export type AnalyzeFoodRequest = {
  image: string; // Base64
};

export type GeneratePlanRequest = {
  region: string;
  preferences: string;
};
