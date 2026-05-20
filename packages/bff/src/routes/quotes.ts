import { Router } from 'express';
import { getQuoteFollowUpActivities } from '../controllers/quotes.controller';

export const quotesRouter = Router();

quotesRouter.get('/:id', getQuoteFollowUpActivities);
