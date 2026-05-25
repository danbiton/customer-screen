
import { z } from "zod"

export const CreateReminderTaskSchema = z.object({
  accountId: z.string(),
  contactId: z.string(),
  dueDateTime: z.string().optional(),
  employeeId: z.string().optional(),
  notes: z.string().max(255),
  quotationNumber: z.string().max(255).optional(),
});