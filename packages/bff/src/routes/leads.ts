import { Router } from 'express';
import { getOpenLeads } from '../controllers/leads.controller';

export const leadsRouter = Router();

leadsRouter.get('/:id', getOpenLeads);