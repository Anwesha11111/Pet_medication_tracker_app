import { z } from 'zod';
import { insertPetSchema, insertMedicationSchema, insertTrackingLogSchema, pets, medications, trackingLogs } from './schema';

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
  pets: {
    list: {
      method: 'GET' as const,
      path: '/api/pets',
      responses: {
        200: z.array(z.custom<typeof pets.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/pets/:id',
      responses: {
        200: z.custom<typeof pets.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/pets',
      input: insertPetSchema,
      responses: {
        201: z.custom<typeof pets.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/pets/:id',
      input: insertPetSchema.partial(),
      responses: {
        200: z.custom<typeof pets.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/pets/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  medications: {
    listByPet: {
      method: 'GET' as const,
      path: '/api/pets/:petId/medications',
      responses: {
        200: z.array(z.custom<typeof medications.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/medications/:id',
      responses: {
        200: z.custom<typeof medications.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/pets/:petId/medications',
      input: insertMedicationSchema.omit({ petId: true }),
      responses: {
        201: z.custom<typeof medications.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/medications/:id',
      input: insertMedicationSchema.partial().omit({ petId: true }),
      responses: {
        200: z.custom<typeof medications.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/medications/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  logs: {
    list: {
      method: 'GET' as const,
      path: '/api/logs',
      input: z.object({
        date: z.string().optional(),
        petId: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof trackingLogs.$inferSelect & { medication: typeof medications.$inferSelect, pet: typeof pets.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/logs',
      input: insertTrackingLogSchema,
      responses: {
        201: z.custom<typeof trackingLogs.$inferSelect>(),
        400: errorSchemas.validation,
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
