import { Request, Response } from 'express';
import { fetchAccount } from '../services/account.service';

export async function getAccountById(
    req: Request,
    res: Response
) {
    const { id } = req.params;

    try {
        const account = await fetchAccount(id);

        res.json(account);
    } catch (error: any) {
        console.error('FULL ERROR:', error);



        res.status(500).json({
            error: {
                code: 'SAP_ERROR',
                message: 'Failed to fetch account',
            },
        });
    }
}