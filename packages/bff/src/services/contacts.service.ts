import { SapV2Client } from '../sap/client';
import { logger } from '../config/logger';
import { ContactsSchema } from '../validation/contacts/contacts.schema';
import { BffError } from '../utils/errors';
import type { Contact } from '@customer-screen/shared-types';

export async function fetchContacts(accountId: string): Promise<Contact[]> {
    const v2 = await SapV2Client.getInstance();

    const filter = `isContactPersonFor/accountId eq '${accountId}'`;

    logger.debug('fetchContacts query', { accountId });

    try {
        const response = await v2.get(
            `contact-person-service/contactPersons?$filter=${filter}`,
        );
        logger.debug('contacts raw', response.data.value);
        return ContactsSchema.parse(response.data.value);
    } catch (error: any) {
        logger.error('Failed to fetch contacts', {
            accountId,
            error: error.response?.data ?? error.message,
        });
        throw new BffError('SAP_CONTACTS_FAILED', 'Failed to fetch contacts', error.response?.status);
    }
}
