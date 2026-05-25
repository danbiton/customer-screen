import { z } from "zod"

export const CreatePhoneCallSchema = z.object({
  accountId: z.string(),
  contactId: z.string(),
  phoneNumber: z.string().optional(),
  direction: z.enum(['in', 'out']),
  subject: z.string().max(255),
});