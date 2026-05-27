import { getV2Client } from '../sap/client';
import { getSecrets } from '../config/secrets';
import { getSapConfig } from '../config/ssm';
import { logger } from '../config/logger';
import { BffError } from '../utils/errors';
import { RecentInteraction } from '@customer-screen/shared-types';
import {InteractionType} from "@customer-screen/shared-types"
import { RecentInteractionsSchema } from '../validation/interactions/interactions.schema';

async function fetchPhoneCalls(v2: any, accountId: string): Promise<RecentInteraction[]> {
    try {
        const response = await v2.get(
            `phone-service/phoneCalls?$filter=account/id eq '${accountId}'`,
        );
        return response.data.value.map((item: any) => ({
            type: InteractionType.PHONE,
            id: item.id,
            displayId: item.displayId,
            updatedOn: item.startDateTime,
            category: item.direction,
            owner: item.owner?.formattedName ?? '',
            info: item.subject ?? '',
            callId: item.callId,
            status: item.status ?? '',
        }));
    } catch (error: any) {
        logger.warn('Failed to fetch phone calls', {
            accountId,
            error: error.response?.data ?? error.message,
        });
        return [];
    }
}

async function fetchEmails(v2: any, accountId: string): Promise<RecentInteraction[]> {
    try {
        const response = await v2.get(
            `email-service/emails?$filter=account/id eq '${accountId}'`,
        );
        return response.data.value.map((item: any) => ({
            type: InteractionType.EMAIL,
            id: item.id,
            displayId: item.displayId,
            updatedOn: item.startDateTime,
            category: item.direction,
            owner: item.owner?.formattedName ?? '',
            info: item.subject ?? '',
            callId: undefined,
            status: item.status ?? '',
        }));
    } catch (error: any) {
        logger.warn('Failed to fetch emails', {
            accountId,
            error: error.response?.data ?? error.message,
        });
        return [];
    }
}

async function fetchChats(v2: any, accountId: string): Promise<RecentInteraction[]> {
    try {
        const response = await v2.get(
            `chat-service/chats?$filter=account/id eq '${accountId}'`,
        );
        return response.data.value.map((item: any) => ({
            type: InteractionType.CHAT,
            id: item.id,
            displayId: item.displayId,
            updatedOn: item.startDateTime,
            category: item.direction,
            owner: item.owner?.formattedName ?? '',
            info: item.subject ?? '',
            callId: item.callId,
            status: item.status ?? '',
        }));
    } catch (error: any) {
        logger.warn('Failed to fetch chats', {
            accountId,
            error: error.response?.data ?? error.message,
        });
        return [];
    }
}

export async function fetchRecentInteractions(
    accountId: string,
): Promise<RecentInteraction[]> {
    const [secrets, sapConfig] = await Promise.all([getSecrets(), getSapConfig()]);

    const v2 = getV2Client(
        sapConfig.v2BaseUrl,
        secrets.V2Credentials,
    );

    logger.debug('fetchRecentInteractions query', {
        accountId,
    });

    try {
        const [phoneCalls, emails, chats] =
            await Promise.all([
                fetchPhoneCalls(v2, accountId),
                fetchEmails(v2, accountId),
                fetchChats(v2, accountId),
            ]);

        const all = [
            ...phoneCalls,
            ...emails,
            ...chats,
        ];

        const validated =
            RecentInteractionsSchema.parse(all);

        logger.info(
            'fetchRecentInteractions success',
            {
                id: accountId,
                count: validated.length,
            },
        );

        return validated.sort(
            (a, b) =>
                new Date(
                    b.updatedOn,
                ).getTime() -
                new Date(
                    a.updatedOn,
                ).getTime(),
        );
    } catch (error: any) {
        logger.error(
            'Failed to fetch recent interactions',
            {
                accountId,
                error:
                    error.response?.data ??
                    error.message,
            },
        );

        throw new BffError(
            'SAP_INTERACTIONS_FAILED',
            'Failed to fetch recent interactions',
            error.response?.status,
        );
    }

}