import { addCreditCardHelper } from "../../../helpers/creditCards/creditCardsHelper";
import { cognitoAuthenticator } from "../../../helpers/utils/cognito_auth";
import { cognitoClientId, colorPrint, currencyUSDT, emptyGUID, getKycValidationDetails, kycValidationError, masterCard4444, notVerifiedUserName, ResponseCode, secondUserPassword, userPassword, userPoolId, walletUserName } from "../../../helpers/utils/env_vars";
import { responseCardType } from "../../creditCards/creditCards";
import { depositWalletRequest, getWalletsResponse } from "../wallets";
import { WalletsAPI } from '../walletsAPI';
import { CreditCardsAPI } from '../../creditCards/creditCardsAPI';

const currency = currencyUSDT;


describe('Authorized user Wallets API tests', () => {
    it("Authorized user can get wallets list [wallet-api]", async () => {
        const userName = walletUserName;
        const cognitoAuth = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId);
        const accessToken = await cognitoAuth.SignIn(userName, userPassword); 
        const resp = await WalletsAPI.getAllWallets(accessToken, currency);
        expect(resp.status).toEqual(ResponseCode.Ok);
    });
});

describe('Unauthenticated Wallets API tests', () => {
    let emptyAccessToken: string
    let NotVerifiedAccessToken: string;
    const userName = notVerifiedUserName;

    beforeAll(async () => {
        const cognitoAuth = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        emptyAccessToken= ''
        NotVerifiedAccessToken = await cognitoAuth.SignIn(userName, userPassword);
    });
    
    it("Unauthenticated user cannot get wallets list [wallet-api]", async () => {
        const resp = await WalletsAPI.getAllWallets(emptyAccessToken, currency);
        expect(resp.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot deposit FT wallet [wallet-api]", async () => {
        const resp = await WalletsAPI.depositWallet(emptyAccessToken, emptyGUID, <depositWalletRequest>{});
        expect(resp.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthorized user cannot withdraw from FT wallet [wallet-api]", async () => {
        const withdrawWalletRequest = {
            amount: 1,
            paymentMethodId: emptyGUID
        };

        const withdrawWalletResp = await WalletsAPI.withdrawToWalletUnAuth(emptyGUID, withdrawWalletRequest);
        expect(withdrawWalletResp.status).toEqual(ResponseCode.Unauthorized);
    });
});


describe('Unverified KYC user Wallets API tests', () => {
    const   addCard = masterCard4444;
    let     NotVerifiedAccessToken: string;
    let     walletId: string;
    let     requestBody: depositWalletRequest;
    let     creditCardId: string;

    beforeAll(async () => {
        const cognitoAuth = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        NotVerifiedAccessToken = await cognitoAuth.SignIn(notVerifiedUserName, secondUserPassword);

        const walletsResp = await WalletsAPI.getAllWallets(NotVerifiedAccessToken, currency);
        walletId = (walletsResp.body).find((x: getWalletsResponse) => x.currency === currency)!.id!;
        
        const creditCard: responseCardType = await addCreditCardHelper(NotVerifiedAccessToken, addCard);
        creditCardId = creditCard.id

        requestBody = {
            amount: 22,
            paymentMethodId: creditCardId
        }
    });

    it("Unverified user cannot deposit FT wallet [wallet-api]", async () => {
        const resp = await WalletsAPI.depositWallet(NotVerifiedAccessToken, walletId, requestBody);
        expect(resp.status).toEqual(ResponseCode.Badrequest);
        expect(getKycValidationDetails(resp)).toEqual(kycValidationError);
    });

    it.skip("Unverified user cannot withdraw FT wallet [wallet-api]", async () => {
        // TODO investigate 500s error + manage the correct preconditions for this test
        const resp = await WalletsAPI.withdrawToWallet(NotVerifiedAccessToken, walletId, requestBody);
        expect(resp.status).toEqual(ResponseCode.Badrequest);
        expect(getKycValidationDetails(resp)).toEqual(kycValidationError);
    });

    it("Unverified user can get wallets list [wallet-api]", async () => {
        const resp = await WalletsAPI.getAllWallets(NotVerifiedAccessToken, currency);
        expect(resp.status).toEqual(ResponseCode.Ok);
    });
});
