import { z } from 'zod';
import { InteractionType } from '@customer-screen/shared-types';

export const RecentInteractionSchema = z.object({
    type: z.nativeEnum(InteractionType),
    id: z.string(),
    displayId: z.string(),
    updatedOn: z.string(),
    category: z.string(),
    owner: z.string(),
    info: z.string(),
    callId: z.string().optional(),
    status: z.string(),
});

export const RecentInteractionsSchema = z
    .array(RecentInteractionSchema)
    .min(1);