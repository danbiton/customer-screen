import { Router } from 'express';
import { getContacts, createContactRequest } from '../controllers/contacts.controller';

export const contactsRouter = Router();

contactsRouter.get('/:id', getContacts);
contactsRouter.post('/request', createContactRequest);
