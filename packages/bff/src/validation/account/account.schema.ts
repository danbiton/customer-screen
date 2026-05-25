import { z } from "zod";

export const AccountSchema = z.object({
    id: z.string(),
    displayId: z.string(),
    formattedName: z.string(),
    lifeCycleStatus: z.string(),
    lifeCycleStatusDescription: z.string(),
    extensions: z.object({
        Z_ECCAccountCode: z.string(),
    }),
});

