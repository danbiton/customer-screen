import { Router } from 'express';
import { getEmployees } from '../controllers/employees.controller';

export const employeesRouter = Router();

employeesRouter.get('/', getEmployees);
