import { Router } from 'express';
import { getContacts } from '../controllers/contacts.controller';

export const contactsRouter = Router();

contactsRouter.get('/:id', getContacts);
