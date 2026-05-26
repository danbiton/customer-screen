import { Router } from 'express';
import { getRecentInteractions } from '../controllers/interactions.controller';

export const interactionsRouter= Router();

interactionsRouter.get('/:id', getRecentInteractions);

