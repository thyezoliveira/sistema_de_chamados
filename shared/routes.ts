import { z } from 'zod';
import { loginSchema, authResponseSchema, users, type TransferWithEquipment } from './schema';

export const errorSchemas = {
  unauthorized: z.object({ message: z.string() }),
  validation: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login',
      input: loginSchema,
      responses: {
        200: authResponseSchema,
        401: errorSchemas.unauthorized,
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/me',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  transfers: {
    list: {
      method: 'GET' as const,
      path: '/api/transfers',
      responses: {
        200: z.array(z.custom<TransferWithEquipment>()),
        401: errorSchemas.unauthorized,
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
