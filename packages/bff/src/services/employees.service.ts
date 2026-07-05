import { SapV2Client } from '../sap/client';
import { logger } from '../config/logger';
import { EmployeesSchema } from '../validation/employees/employees.schema';
import { BffError } from '../utils/errors';
import type { Employee } from '@customer-screen/shared-types';

export async function fetchEmployees(): Promise<Employee[]> {
  const v2 = await SapV2Client.getInstance();

  logger.debug('fetchEmployees called');

  try {
    const response = await v2.get('employee-service/employees');
    logger.debug('employees raw count', { count: response.data.value?.length });
    return EmployeesSchema.parse(response.data.value);
  } catch (error: any) {
    logger.error('Failed to fetch employees', {
      error: error.response?.data ?? error.message,
    });
    throw new BffError('SAP_EMPLOYEES_FAILED', 'Failed to fetch employees', error.response?.status);
  }
}
