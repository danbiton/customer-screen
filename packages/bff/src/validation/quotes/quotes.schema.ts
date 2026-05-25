import { z } from 'zod';

const OwnerSchema = z.object({
  partyId: z.string(),
  partyDisplayId: z.string(),
  partyName: z.string(),
  email: z.string().optional(),
});
export const QuoteFollowUpRowSchema = z.object({
  displayId: z.string(),
  documentDate: z.string(),
  owner: OwnerSchema,
  lifeCycleStatus: z.string(),
  progressStatus: z.string(),
  validityPeriod: z.object({
    startDate: z.string(),
    endDate: z.string(),
  }),
});

export const QuoteFollowUpsResponseSchema = z.array(
    QuoteFollowUpRowSchema
);

// export type QuoteFollowUpRow = z.infer<
//   typeof QuoteFollowUpRowSchema
// >;

// export type QuoteFollowUpsResponse = z.infer<
//   typeof QuoteFollowUpsResponseSchema
// >;