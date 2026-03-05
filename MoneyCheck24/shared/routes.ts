import { z } from 'zod';
import { 
  insertUserSchema, users,
  insertCheckSubmissionSchema, checkSubmissions,
  insertCaseSchema, cases,
  insertDocumentSchema, documents,
  insertMessageSchema, messages,
  insertTaskSchema, tasks
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/auth/register' as const,
      input: z.object({ email: z.string().email(), password: z.string(), name: z.string() }),
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({ email: z.string().email(), password: z.string() }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: {
        200: z.object({ success: z.boolean() })
      }
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  check: {
    submit: {
      method: 'POST' as const,
      path: '/api/check/submit' as const,
      input: z.object({
        email: z.string().email().optional(),
        answers: z.any()
      }),
      responses: {
        201: z.custom<typeof checkSubmissions.$inferSelect>(),
        400: errorSchemas.validation,
      }
    }
  },
  cases: {
    me: {
      method: 'GET' as const,
      path: '/api/cases/me' as const,
      responses: {
        200: z.array(z.custom<typeof cases.$inferSelect>())
      }
    },
    createFromCheck: {
      method: 'POST' as const,
      path: '/api/cases/create-from-check' as const,
      input: z.object({ submissionId: z.number() }),
      responses: {
        201: z.custom<typeof cases.$inferSelect>()
      }
    },
    getTasks: {
      method: 'GET' as const,
      path: '/api/cases/:id/tasks' as const,
      responses: {
        200: z.array(z.custom<typeof tasks.$inferSelect>())
      }
    },
    getDocuments: {
      method: 'GET' as const,
      path: '/api/cases/:id/documents' as const,
      responses: {
        200: z.array(z.custom<typeof documents.$inferSelect>())
      }
    }
  },
  messages: {
    list: {
      method: 'GET' as const,
      path: '/api/messages/:caseId' as const,
      responses: {
        200: z.array(z.custom<typeof messages.$inferSelect>())
      }
    },
    send: {
      method: 'POST' as const,
      path: '/api/messages/:caseId' as const,
      input: z.object({ text: z.string() }),
      responses: {
        201: z.custom<typeof messages.$inferSelect>()
      }
    }
  },
  documents: {
    upload: {
      method: 'POST' as const,
      path: '/api/documents/upload' as const,
      // File upload handled by multipart form
      responses: {
        201: z.custom<typeof documents.$inferSelect>()
      }
    },
    download: {
      method: 'GET' as const,
      path: '/api/documents/:id/download' as const,
      responses: {
        200: z.any() 
      }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/documents/:id' as const,
      responses: {
        204: z.void()
      }
    }
  },
  admin: {
    leads: {
      method: 'GET' as const,
      path: '/api/admin/leads' as const,
      responses: {
        200: z.array(z.any()) 
      }
    },
    leadDetail: {
      method: 'GET' as const,
      path: '/api/admin/leads/:id' as const,
      responses: {
        200: z.any() 
      }
    },
    updateCaseStatus: {
      method: 'PATCH' as const,
      path: '/api/admin/cases/:id/status' as const,
      input: z.object({ status: z.string() }),
      responses: {
        200: z.custom<typeof cases.$inferSelect>()
      }
    },
    updateCaseNotes: {
      method: 'PATCH' as const,
      path: '/api/admin/cases/:id/notes' as const,
      input: z.object({ notes: z.string() }),
      responses: {
        200: z.custom<typeof cases.$inferSelect>()
      }
    },
    createTask: {
      method: 'POST' as const,
      path: '/api/admin/cases/:id/tasks' as const,
      input: z.object({ title: z.string() }),
      responses: {
        201: z.custom<typeof tasks.$inferSelect>()
      }
    },
    updateTask: {
      method: 'PATCH' as const,
      path: '/api/admin/tasks/:id' as const,
      input: z.object({ done: z.boolean() }),
      responses: {
        200: z.custom<typeof tasks.$inferSelect>()
      }
    }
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
