import request                              from 'supertest';
import { cognitoAuthenticator }             from './cognito_auth';
import {
    expiredCard, 
    worldpayIdentity }                      from './env_vars';

import {
    userPoolId,
    cognitoClientId,
    userName,
    userPassword }                          from './env_vars';
    
import { walletUrlGetRequestAuthorized }    from './requests';


export const negativeAddCardTest = () => {

    describe('negative tests', () => {
        let accessToken: string;

        beforeAll(async () => {
            const cognitoAuth = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
            accessToken = await cognitoAuth.SignIn(userName, userPassword);
        });

        it("should not add new card with 3ds1-not-enrolled card holder",async () => {
            const getCardId = await walletUrlGetRequestAuthorized(accessToken, '/api/v1/myCreditCards', {})
            .expect(200);

            const payMethods    = getCardId.body
            if (payMethods.length === 0) {
                const addCreditCardPayload = {
                    cardExpiryDate: expiredCard.cardExpiryDate,
                    cardNumber: expiredCard.cardNumber,
                    cvc: expiredCard.cvc,
                    identity: worldpayIdentity
                };
                const addCardRequest = await request("https://try.access.worldpay.com")
                    .post("/verifiedTokens/sessions")
                    .send(addCreditCardPayload) 
                    .set('content-type', 'application/vnd.worldpay.verified-tokens-v1.hal+json')
                    expect(addCardRequest.body.errorName).toBe("bodyDoesNotMatchSchema")
                    expect(400)
            }
        })
    });
}