import { cognitoAuthenticator }             from './cognito_auth';
import { cardType, responseCardType }       from './types';

import { 
    walletUrlDeleteRequestAuthorized,
    walletUrlGetRequestAuthorized }         from './requests';

import {
    userPoolId,
    cognitoClientId,
    userName,
    userPassword,
    colorPrint }                            from './env_vars';


export const deleteCardTest = (cardToDelete: cardType) => {

    describe('operations with adding/deleting card', () => {
        let accessToken: string;

        beforeAll(async () => {
            const cognitoAuth = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
            accessToken = await cognitoAuth.SignIn(userName, userPassword);
        });

        it("should delete card", async () => {
            const getCardId = await walletUrlGetRequestAuthorized(accessToken, '/api/v1/myCreditCards', {})
            .expect(200);

            const payMethods    = getCardId.body
            const payMethodId   = await payMethods.filter((responceCard: responseCardType) => responceCard.last4 === String(cardToDelete.cardNumber).slice(-4))[0].id
            
            if (payMethodId === null) {
                await colorPrint("no such cards found")
            } else {
                await walletUrlDeleteRequestAuthorized(accessToken, `/api/v1/myCreditCards/${payMethodId}`, {})
                .expect(200)
            }  
        });
    });

}