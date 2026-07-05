import { z } from 'zod';

export const ContactSchema = z.object({
    id: z.string(),
    displayId: z.string().optional(),
    formattedName: z.string(),
    mobileFormattedNumber: z.string().optional(),
    // workPhone: z.string().optional(),
    // email: z.string().optional(),
    isContactPersonFor: z.array(z.object({
        accountId: z.string(),
        functionalTitleDescription: z.string().optional(),
    })).optional(),
});

export const ContactsSchema = z.array(ContactSchema);
