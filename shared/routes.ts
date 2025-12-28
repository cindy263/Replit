import { z } from 'zod';
import { insertComplaintSchema, complaints, urgencyEnum, statusEnum } from './schema';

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
  complaints: {
    list: {
      method: 'GET' as const,
      path: '/api/complaints',
      input: z.object({
        status: z.enum(statusEnum).optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof complaints.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/complaints/:id',
      responses: {
        200: z.custom<typeof complaints.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/complaints',
      input: insertComplaintSchema,
      responses: {
        201: z.custom<typeof complaints.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/complaints/:id',
      input: z.object({
        assignedUrgency: z.enum(urgencyEnum).optional(),
        status: z.enum(statusEnum).optional(),
        nurseNotes: z.string().optional(),
        doctorNotes: z.string().optional(),
        summary: z.string().optional(),
      }),
      responses: {
        200: z.custom<typeof complaints.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  operations: {
    stats: {
      method: 'GET' as const,
      path: '/api/operations/stats',
      responses: {
        200: z.object({
          totalPatients: z.number(),
          patientsByStatus: z.record(z.string(), z.number()),
          patientsByTriage: z.record(z.string(), z.number()),
          averageWaitTimeToNurse: z.number(),
          averageWaitTimeToDcotor: z.number(),
          emergencyCount: z.number(),
          priorityCount: z.number(),
          routineCount: z.number(),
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

export type ComplaintInput = z.infer<typeof api.complaints.create.input>;
export type ComplaintUpdateInput = z.infer<typeof api.complaints.update.input>;
