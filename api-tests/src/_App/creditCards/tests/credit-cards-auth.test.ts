import { cognitoAuthenticator } from '../../../helpers/utils/cognito_auth';
import { ResponseCode, userPoolId, cognitoClientId, userName, userPassword, walletUserName, creditcardsUserName } from '../../../helpers/utils/env_vars';
import { addCreditCardClientRequest } from '../creditCards';
import { CreditCardsAPI } from '../creditCardsAPI';
import { randomString } from '../../../helpers/commands';


describe('Authorized user Credit Cards API tests', () => {
    let accessToken: string;
    const userName = creditcardsUserName
    beforeAll(async () => {
        const cognitoAuth   = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        accessToken = await cognitoAuth.SignIn(userName, userPassword);
    });

    it("Authorized user can get credit cards list [wallet-api]", async () => {
        const resp = await CreditCardsAPI.getCreditCards(accessToken);
        expect(resp.status).toEqual(ResponseCode.Ok);
    });
});

describe('Unauthenticated user Credit Cards API tests', () => {
    let accessToken =  randomString(20);
    let creditCardId: string;

    it("Unauthenticated user cannot get credit cards list [wallet-api]", async () => {
        const resp = await CreditCardsAPI.getCreditCards(accessToken);
        expect(resp.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot add credit card [wallet-api]", async () => {
        const clientResp = await CreditCardsAPI.addCreditCardClient(accessToken, <addCreditCardClientRequest>{});
        expect(clientResp.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot delete a credit card [wallet-api]", async () => {
        const clientResp = await CreditCardsAPI.deleteCreditCard(accessToken, creditCardId);
        expect(clientResp.status).toEqual(ResponseCode.Unauthorized);
    });
});
