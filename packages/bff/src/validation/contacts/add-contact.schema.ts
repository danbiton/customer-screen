import { z } from 'zod';

export const AddContactRequestSchema = z.object({
  accountId: z.string().min(1),
  formattedName: z.string().min(1),
  functionalTitleDescription: z.string().optional(),
  phone: z.string().optional(),
  mobileFormattedNumber: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
});
