import { Request, Response } from 'express';
import { fetchEmployees } from '../services/employees.service';
import { logger } from '../config/logger';

export async function getEmployees(req: Request, res: Response) {
  logger.info('getEmployees called');

  try {
    const employees = await fetchEmployees();
    logger.info('getEmployees success', { count: employees.length });
    res.json(employees);
  } catch (error: any) {
    logger.error('getEmployees failed', { error: error.message });
    res.status(error.sapStatus ?? 500).json({ error });
  }
}
