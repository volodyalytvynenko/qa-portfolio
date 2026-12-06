import request                              from 'supertest';
import { cognitoAuthenticator }             from './cognito_auth';

import { 
    walletUrlGetRequestAuthorized,
    walletUrlPostRequestAuthorized }        from './requests';

import { 
    worldpayIdentity,
    colorPrint,
    userPoolId,
    cognitoClientId,
    userName,
    userPassword }                          from './env_vars';

import { 
    cardType, 
    responseCardType }                      from './types';


export const addCardTest = (cardToAdd: cardType) => {

    describe('operations with adding/deleting card', () => {
        let accessToken: string;

        beforeAll(async () => {
            const cognitoAuth   = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
            accessToken         = await cognitoAuth.SignIn(userName, userPassword);
        });

        it("should add new card with 3ds1-not-enrolled card holder",async () => {
            const getCardId = await walletUrlGetRequestAuthorized(accessToken, '/api/v1/myCreditCards', {})
            .expect(200);

            const payMethods    = await (getCardId.body).filter((responceCard: responseCardType) => responceCard.last4 === String(cardToAdd.cardNumber).slice(-4))
            
            if (payMethods.length === 0) {
                const addCreditCardPayload = {
                    cardExpiryDate: cardToAdd.cardExpiryDate,
                    cardNumber: cardToAdd.cardNumber,
                    cvc: cardToAdd.cvc,
                    identity: worldpayIdentity
                };
                const addCardRequest = await request("https://try.access.worldpay.com")
                    .post("/verifiedTokens/sessions")
                    .send(addCreditCardPayload) 
                    .set('content-type', 'application/vnd.worldpay.verified-tokens-v1.hal+json')
                
                const addCardRequestId = addCardRequest.body._links['verifiedTokens:session'].href
        
                const clientAppCardAddPayload = {
                    cardHolder: cardToAdd.owner,
                    id: addCardRequestId,
                    isTemporary: false,
                    paymentMethodType: "CreditCard",
                    paymentProvider: "Worldpay"
                };
        
                await walletUrlPostRequestAuthorized(accessToken, '/api/v1/myCreditCards', clientAppCardAddPayload)

            } else {
                await colorPrint("1 or more cards already exist")
            }
        })
    });

}