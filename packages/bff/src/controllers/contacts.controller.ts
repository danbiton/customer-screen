import { Request, Response } from 'express';
import { fetchContacts } from '../services/contacts.service';
import { logger } from '../config/logger';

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
