import { Router } from 'express';
import { getAccountById } from '../controllers/account.controller';

export const accountRouter = Router();

accountRouter.get('/accountId/:id', getAccountById);