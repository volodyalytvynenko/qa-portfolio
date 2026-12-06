import { describe, beforeAll }              from '@jest/globals';
import { cognitoAuthenticator }             from './cognito_auth';

import { 
    walletUrlGetRequestAuthorized,
    walletUrlPostRequestAuthorized }        from './requests';

import { 
    responseCardType,
    walletType }                            from './types';
import {
    userPoolId,
    cognitoClientId,
    userName,
    userPassword,
    overTopUpAmount,
    maxSystemLimit }                        from './env_vars';


export const USDTAUDTPositiveNegativeTest = () => {

    describe("api tests", () => {

        let accessToken: string;

        beforeAll(async () => {
            const cognitoAuth   = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
            accessToken         = await cognitoAuth.SignIn(userName, userPassword);
        });

        it.each([
            ['negative AUDT buy',       'AUDT', overTopUpAmount,    400],
            ['negative USDT buy',       'USDT', overTopUpAmount,    400],
            ['AUDT buy',                'AUDT', maxSystemLimit,     200],
            ['USDT buy',                'USDT', maxSystemLimit,     200]
        ])(`%s`, async (it, currency, amount, expect) => {
        

            const getCardId   = await walletUrlGetRequestAuthorized(accessToken, '/api/v1/myCreditCards', {})
            .expect(200);

            const payMethods  = getCardId.body;
            const payMethodId = await (payMethods.filter((card: responseCardType) => card.cardHolder === "3ds1-not-enrolled"))[0].id;

            const getWalletId = await walletUrlGetRequestAuthorized(accessToken, '/api/v1/wallets', {})
            .expect(200);
        
            const wallets  = getWalletId.body;
            const walletId = await (wallets.filter((wallet: walletType) => wallet.currency === currency))[0].id;

            const dataPayload = {
                paymentMethodId: payMethodId,
                amount: amount,
            };

            await new Promise(resolve => setTimeout(resolve, 2000));
            await walletUrlPostRequestAuthorized(accessToken, `/api/v1/wallets/${walletId}/deposit`, dataPayload)
            .expect(expect);

        }, 10000)
    });
}



