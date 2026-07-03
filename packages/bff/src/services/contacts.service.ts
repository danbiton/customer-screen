import { SapV2Client } from '../sap/client';
import { logger } from '../config/logger';
import { ContactsSchema } from '../validation/contacts/contacts.schema';
import { BffError } from '../utils/errors';
import type { Contact, AddContactRequest } from '@customer-screen/shared-types';
import { TaskCategory, TaskStatus } from '@customer-screen/shared-types';
import { CONTACT_REQUEST_OWNER_ID, CONTACT_REQUEST_DESCRIPTION, CONTACT_NOTES_LABELS } from '../sap/constants';

export async function requestContactCreation(body: AddContactRequest): Promise<void> {
    const v2 = await SapV2Client.getInstance();

    const notesLines = [
        `${CONTACT_NOTES_LABELS.fullName}: ${body.formattedName}`,
        body.functionalTitleDescription ? `${CONTACT_NOTES_LABELS.role}: ${body.functionalTitleDescription}` : null,
        body.phone ? `${CONTACT_NOTES_LABELS.phone}: ${body.phone}` : null,
        body.mobileFormattedNumber ? `${CONTACT_NOTES_LABELS.mobile}: ${body.mobileFormattedNumber}` : null,
        body.email ? `${CONTACT_NOTES_LABELS.email}: ${body.email}` : null,
    ].filter(Boolean).join('\n');

    const payload = {
        description: CONTACT_REQUEST_DESCRIPTION,
        account: { id: body.accountId },
        owner: { id: CONTACT_REQUEST_OWNER_ID },
        distributionChannel: '',
        division: '',
        startDateTime: '',
        dueDateTime: '',
        priority: '',
        status: TaskStatus.OPEN,
        taskCategory: TaskCategory.CONTACT_REQUEST,
        isMandatory: true,
        notes: [{ content: notesLines }],
    };

    logger.debug('requestContactCreation payload', { accountId: body.accountId });

    try {
        await v2.post('task-service/tasks', payload);
    } catch (error: any) {
        logger.error('Failed to create contact request', {
            accountId: body.accountId,
            error: error.response?.data ?? error.message,
        });
        throw new BffError('SAP_CONTACT_REQUEST_FAILED', 'Failed to create contact request', error.response?.status);
    }
}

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
