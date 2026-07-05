
import { z } from "zod"

export const CreateReminderTaskSchema = z.object({
  accountId: z.string(),
  contactId: z.string(),
  description: z.string().max(255).optional(),
  dueDateTime: z.string().optional(),
  employeeId: z.string().optional(),
  notes: z.string().max(255).optional(),
  quotationNumber: z.string().max(255).optional(),
});