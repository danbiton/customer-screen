import { getC4cClient } from '../sap/client';
import { getSecrets } from '../config/secrets';


export async function fetchAccount(id: string) {

    const secrets = await getSecrets();

    console.log("secrets: ", secrets)
    const v2 = getC4cClient(
        process.env.SAP_V2_BASE_URL ?? '',
        secrets.V2Credentials,

    );

    const response = await v2.get(
        `account-service/accounts?$filter=id eq '${id}'`,

    );
    const account = response.data.value[0];

    return account

}