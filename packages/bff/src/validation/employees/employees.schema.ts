import { z } from 'zod';

export const EmployeeSchema = z.object({
  id: z.string(),
  displayId: z.string().optional(),
  formattedName: z.string(),
});

export const EmployeesSchema = z.array(EmployeeSchema);
