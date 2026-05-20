import { Router } from 'express';
import { getFieldRepVisits } from '../controllers/visits.controller';

export const visitsRouter = Router();

visitsRouter.get('/:id', getFieldRepVisits);