import { z } from 'zod';
import { insertHealthDataSchema, insertFoodLogSchema, healthData, foodLogs, dietPlans, workoutPlans } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  health: {
    sync: {
      method: 'POST' as const,
      path: '/api/health/sync' as const,
      input: insertHealthDataSchema,
      responses: {
        201: z.custom<typeof healthData.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    history: {
      method: 'GET' as const,
      path: '/api/health/history' as const,
      responses: {
        200: z.array(z.custom<typeof healthData.$inferSelect>()),
      },
    },
  },
  food: {
    analyze: {
      method: 'POST' as const,
      path: '/api/food/analyze' as const,
      input: z.object({
        image: z.string(), // base64
      }),
      responses: {
        200: z.object({
          foodName: z.string(),
          protein: z.number(),
          calories: z.number(),
          carbs: z.number(),
          fats: z.number(),
          analysis: z.string(), // "Auntie's" comment
        }),
        500: errorSchemas.internal,
      },
    },
    log: {
      method: 'POST' as const,
      path: '/api/food/log' as const,
      input: insertFoodLogSchema,
      responses: {
        201: z.custom<typeof foodLogs.$inferSelect>(),
      },
    },
    history: {
      method: 'GET' as const,
      path: '/api/food/history' as const,
      responses: {
        200: z.array(z.custom<typeof foodLogs.$inferSelect>()),
      },
    },
  },
  plans: {
    generate: {
      method: 'POST' as const,
      path: '/api/plans/generate' as const,
      input: z.object({
        region: z.string(),
        preferences: z.string(),
      }),
      responses: {
        200: z.object({
          dietPlan: z.custom<typeof dietPlans.$inferSelect>(),
          workoutPlan: z.custom<typeof workoutPlans.$inferSelect>(),
        }),
      },
    },
    latest: {
      method: 'GET' as const,
      path: '/api/plans/latest' as const,
      responses: {
        200: z.object({
          dietPlan: z.custom<typeof dietPlans.$inferSelect>().optional(),
          workoutPlan: z.custom<typeof workoutPlans.$inferSelect>().optional(),
        }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
