import { z } from "zod"

export const CreatePhoneCallSchema = z.object({
  accountId: z.string(),
  contactId: z.string(),
  phoneNumber: z.string().optional(),
  direction: z.enum(['in', 'out']),
  subject: z.string().max(255),
  notes: z.string().max(1000).optional(),
  quotationNumber: z.string().optional(),
  quotationValue: z.number().optional(),
  recipients: z.array(z.string().email()).optional(),
});