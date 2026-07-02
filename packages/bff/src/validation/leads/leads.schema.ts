import { z } from 'zod';

export const OpenLeadSchema = z.object({
    id: z.string(),
    name: z.string(),

    origin: z.string().optional(),

    lifeCycleStatus: z.string().optional(),
    expectedRevenueAmount: z.object({
        content: z.number(),
        currencyCode: z.string(),
    }).optional(),


    owner: z.object({
        id: z.string(),
        displayId: z.string(),
        addressId: z.string(),
        determinationMethod: z.string(),
        formattedName: z.string(),
        email: z.string().email(),
    }),

    adminData: z.object({
        updatedOn: z.string().datetime(),
    }),

});
export const OpenLeadsSchema = z.array(OpenLeadSchema);


