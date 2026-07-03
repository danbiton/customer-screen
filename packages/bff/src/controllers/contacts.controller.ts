import { Request, Response } from 'express';
import { fetchContacts, requestContactCreation } from '../services/contacts.service';
import { logger } from '../config/logger';
import { AddContactRequestSchema } from '../validation/contacts/add-contact.schema';
import { BffError } from '../utils/errors';

export async function createContactRequest(req: Request, res: Response) {
    const body = AddContactRequestSchema.parse(req.body);
    try {
        await requestContactCreation(body);
        res.status(201).json({ message: 'Contact request created successfully' });
    } catch (error: any) {
        logger.error('createContactRequest failed', { error: error.message });
        res.status(error.sapStatus ?? 500).json({ error: new BffError('SAP_ERROR', 'Failed to create contact request', error.response?.status) });
    }
}

export async function getContacts(req: Request, res: Response) {
    const { id } = req.params;

    logger.info('getContacts called', { id });

    try {
        const contacts = await fetchContacts(id);
        logger.info('getContacts success', { id, count: contacts.length });
        res.json(contacts);
    } catch (error: any) {
        logger.error('getContacts failed', { id, error: error.message });
        res.status(error.sapStatus ?? 500).json({ error });
    }
}
