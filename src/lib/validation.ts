import { z } from 'zod'

export const docStatusSchema = z.enum(['draft', 'review', 'published', 'archived'])
export const docTypeSchema = z.string().min(1)

export const createDocumentSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  type: docTypeSchema,
  status: docStatusSchema.optional(),
  category: z.string().trim().max(100).optional(),
  tags: z.array(z.string().trim().max(50)).max(20).optional(),
  author: z.string().trim().max(120).optional(),
  institution: z.string().trim().max(200).optional(),
  content: z.unknown().optional(),
  meta: z.record(z.string(), z.unknown()).optional(),
  templateId: z.string().optional(),
  templateName: z.string().optional(),
  favorites: z.boolean().optional(),
})

export const updateDocumentSchema = createDocumentSchema.partial().extend({
  title: z.string().trim().min(1).max(200).optional(),
})

export const createTemplateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  description: z.string().trim().max(500).optional(),
  category: z.string().trim().max(100).optional(),
  docType: z.string().trim().min(1).optional(),
  status: z.enum(['draft', 'published']).optional(),
  isDefault: z.boolean().optional(),
  config: z.record(z.string(), z.unknown()).optional(),
})

export const updateTemplateSchema = createTemplateSchema.partial()

export function parseBody<T>(schema: z.ZodSchema<T>, body: unknown): { data: T } | { error: string } {
  const result = schema.safeParse(body)
  if (!result.success) {
    return { error: result.error.issues[0]?.message ?? 'Invalid request body' }
  }
  return { data: result.data }
}
