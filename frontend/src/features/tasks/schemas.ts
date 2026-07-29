import { z } from 'zod';

export const taskSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(200),
  description: z.string().trim().max(2000).optional().or(z.literal('')),
  project: z.string().min(1, 'Select a project'),
  assignee: z.string().optional().or(z.literal('')),
  status: z.enum(['todo', 'in_progress', 'done']),
  priority: z.enum(['low', 'medium', 'high']),
  dueDate: z.string().optional().or(z.literal('')),
});

export type TaskFormValues = z.infer<typeof taskSchema>;
