import { z } from 'zod';

export const projectSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(150),
  description: z.string().trim().max(1000).optional().or(z.literal('')),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;
