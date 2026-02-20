import { db } from "./db";
import {
  healthData, foodLogs, dietPlans, workoutPlans,
  type InsertHealthData, type InsertFoodLog, type User
} from "@shared/schema";
import { users } from "@shared/models/auth";
import { eq, desc } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth/storage";

export interface IStorage {
  // Auth (Inherited/Composed)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: any): Promise<User>;

  // Health
  addHealthData(data: InsertHealthData): Promise<typeof healthData.$inferSelect>;
  getHealthHistory(userId: string): Promise<(typeof healthData.$inferSelect)[]>;

  // Food
  logFood(data: InsertFoodLog): Promise<typeof foodLogs.$inferSelect>;
  getFoodHistory(userId: string): Promise<(typeof foodLogs.$inferSelect)[]>;

  // Plans
  saveDietPlan(userId: string, planData: any, region: string): Promise<typeof dietPlans.$inferSelect>;
  saveWorkoutPlan(userId: string, planData: any): Promise<typeof workoutPlans.$inferSelect>;
  getLatestPlans(userId: string): Promise<{ diet: typeof dietPlans.$inferSelect | undefined; workout: typeof workoutPlans.$inferSelect | undefined }>;
}

export class DatabaseStorage implements IStorage {
  // Auth Delegates
  async getUser(id: string) { return authStorage.getUser(id); }
  async upsertUser(user: any) { return authStorage.upsertUser(user); }

  // Health
  async addHealthData(data: InsertHealthData) {
    const [entry] = await db.insert(healthData).values(data).returning();
    return entry;
  }

  async getHealthHistory(userId: string) {
    return db.select().from(healthData).where(eq(healthData.userId, userId)).orderBy(desc(healthData.timestamp)).limit(50);
  }

  // Food
  async logFood(data: InsertFoodLog) {
    const [entry] = await db.insert(foodLogs).values(data).returning();
    return entry;
  }

  async getFoodHistory(userId: string) {
    return db.select().from(foodLogs).where(eq(foodLogs.userId, userId)).orderBy(desc(foodLogs.timestamp));
  }

  // Plans
  async saveDietPlan(userId: string, planData: any, region: string) {
    const [plan] = await db.insert(dietPlans).values({ userId, planData, region }).returning();
    return plan;
  }

  async saveWorkoutPlan(userId: string, planData: any) {
    const [plan] = await db.insert(workoutPlans).values({ userId, planData }).returning();
    return plan;
  }

  async getLatestPlans(userId: string) {
    const [diet] = await db.select().from(dietPlans).where(eq(dietPlans.userId, userId)).orderBy(desc(dietPlans.createdAt)).limit(1);
    const [workout] = await db.select().from(workoutPlans).where(eq(workoutPlans.userId, userId)).orderBy(desc(workoutPlans.createdAt)).limit(1);
    return { diet, workout };
  }
}

export const storage = new DatabaseStorage();
