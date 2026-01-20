import { z } from 'zod';
import { 
  insertCompetitorSchema, 
  competitors, 
  mentions, 
  industryNews, 
  insertReportSchema, 
  reports 
} from './schema';

// Shared error schemas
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
  competitors: {
    list: {
      method: 'GET' as const,
      path: '/api/competitors',
      responses: {
        200: z.array(z.custom<typeof competitors.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/competitors',
      input: insertCompetitorSchema,
      responses: {
        201: z.custom<typeof competitors.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/competitors/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  mentions: {
    list: {
      method: 'GET' as const,
      path: '/api/mentions',
      input: z.object({
        competitorId: z.string().optional(),
        isOwnBrand: z.string().optional(), // boolean passed as string in query
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof mentions.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/mentions',
      input: z.object({
        content: z.string(),
        source: z.string(),
        url: z.string().optional(),
        competitorId: z.number().optional(),
        isOwnBrand: z.boolean().optional(),
      }),
      responses: {
        201: z.custom<typeof mentions.$inferSelect>(),
      },
    },
  },
  industryNews: {
    list: {
      method: 'GET' as const,
      path: '/api/industry-news',
      responses: {
        200: z.array(z.custom<typeof industryNews.$inferSelect>()),
      },
    },
    // No create endpoint exposed to frontend typically, backend job or internal tool populates this
    // But for MVP/Demo, we might want a way to seed/add news
  },
  reports: {
    list: {
      method: 'GET' as const,
      path: '/api/reports',
      responses: {
        200: z.array(z.custom<typeof reports.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/reports',
      input: z.object({
        type: z.enum(['daily', 'weekly', 'competitor']), // Example types
        targetId: z.number().optional(), // For specific competitor report
      }),
      responses: {
        201: z.custom<typeof reports.$inferSelect>(),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/reports/:id',
      responses: {
        200: z.custom<typeof reports.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  // Dashboard stats
  stats: {
    get: {
      method: 'GET' as const,
      path: '/api/stats',
      responses: {
        200: z.object({
          competitorCount: z.number(),
          mentionCount: z.number(),
          avgSentiment: z.number(), // -1 to 1 or 0-100
          shareOfVoice: z.array(z.object({ name: z.string(), value: z.number() })),
          sentimentTrend: z.array(z.object({ date: z.string(), positive: z.number(), negative: z.number(), neutral: z.number() })),
        }),
      },
    },
  }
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
