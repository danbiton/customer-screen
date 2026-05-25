import { z } from 'zod';

export const SapVisitSchema = z.object({
  id: z.string(),

  status: z.string(),

  scheduledStartDateTime: z.string().datetime(),

  owner: z.object({
    formattedName: z.string(),
  }),

  organizer: z.object({
    formattedName: z.string(),
  }).optional(),

  notes: z.array(
    z.object({
      plainContent: z.string(),
    }),
  ).optional(),
});

export const SapVisitsSchema = z.array(SapVisitSchema);

