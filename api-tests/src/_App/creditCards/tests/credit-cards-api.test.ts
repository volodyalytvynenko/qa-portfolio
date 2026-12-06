import { cognitoAuthenticator } from "../../../helpers/utils/cognito_auth";
import { cognitoClientId, getValidationDetails, masterCard0009, masterCard4444, ResponseCode, userPassword, userPoolId, visa0000, visa1111, worldpayIdentity, creditcardsUserName, invalidIssuerVisa0000 } from "../../../helpers/utils/env_vars";
import { CreditCardsAPI } from '../creditCardsAPI';
import { addCreditCardHelper, addCreditCardWithoutDeletionHelper, removeAllCreditCards } from "../../../helpers/creditCards/creditCardsHelper";
import { responseCardType } from "../creditCards";
import { randomString } from '../../../helpers/commands';

describe('Credit Cards API tests', () => {
    let accessToken: string;
    const userName = creditcardsUserName
    jest.setTimeout(400000);
    
    beforeAll(async () => {
        const cognitoAuth   = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        accessToken         = await cognitoAuth.SignIn(userName, userPassword);
    });
    

    it("Authorized user can add a credit card [wallet-api]", async () => {
        const addCard = masterCard0009;
        await addCreditCardHelper(accessToken, addCard)
    });

    it("Authorized user can delete a credit card [wallet-api]", async () => {
        const removeCard = masterCard4444;

        const creditCard: responseCardType = await addCreditCardHelper(accessToken, removeCard);
        const removeCardResp = await CreditCardsAPI.deleteCreditCard(accessToken, creditCard.id);
        expect(removeCardResp.status).toEqual(ResponseCode.Ok);

        const getCardsResp = await CreditCardsAPI.getCreditCards(accessToken);
        const verifyCard = (getCardsResp.body).filter((x: responseCardType) => x.id === String (creditCard.id));
        expect(verifyCard.length).toBe(0);
    },70000); 

    it("Authorized user cannot add a credit card twice [wallet-api]", async () => {
        const addCard = visa1111;
        await addCreditCardHelper(accessToken, addCard)
        await addCreditCardWithoutDeletionHelper(accessToken, addCard, 400)
        // TODO
    });

    it("Authorized user cannot add a credit card with invalid card issuer [wallet-api]", async () => {
        const addCard = invalidIssuerVisa0000;
        addCreditCardHelper(accessToken, addCard)
    }, 10000);

    // TODO to implement that test case
    it.skip('Authorized user without KYC cannot deposit wallet [wallet-api]', () => { });
});
