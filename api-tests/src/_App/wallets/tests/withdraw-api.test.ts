import { cognitoAuthenticator } from "../../../helpers/utils/cognito_auth";
import { cognitoClientId, colorPrint, currencyAUDT, currencyUSDT, getValidationDetails, lessTopUpAmount, masterCard4444, overTopUpAmount, ResponseCode, userPassword, userPoolId, walletApiTestsCard, walletUserName, worldpayIdentity } from "../../../helpers/utils/env_vars";
import { depositWalletRequest, getWalletsResponse as getWalletResponse } from "../wallets";
import { CreditCardsAPI } from '../../creditCards/creditCardsAPI';
import { WalletsAPI } from '../walletsAPI';
import { responseCardType } from "../../creditCards/creditCards";
import { addCreditCardHelper } from "../../../helpers/creditCards/creditCardsHelper";
import { depositWalletHelper } from "../../../helpers/wallets/walletsHelper";
import 'jest-matcher-one-of';

describe('Withdraw Fiat Tokens API tests', () => {
    const currency1 = currencyUSDT;
    const currency2 = currencyAUDT;

    let accessToken: string;
    let withdrawWalletRequest: depositWalletRequest;
    let creditCard: responseCardType;
    let wallet: getWalletResponse;
    let wallet2: getWalletResponse;
    let walletbalance: number
    const userName = walletUserName;

    beforeAll(async () => {
        const cognitoAuth   = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        accessToken         = await cognitoAuth.SignIn(userName, userPassword);
        const addCard       = masterCard4444;
        creditCard          = await addCreditCardHelper(accessToken, addCard)
        

        // get wallets list
        const getWalletsResp = await WalletsAPI.getAllWallets(accessToken, currency1);
        wallet = (getWalletsResp.body).find((x: getWalletResponse) => x.currency === currency1)!;
        wallet2 = (getWalletsResp.body).find((x: getWalletResponse) => x.currency === currency2)!;
        walletbalance = wallet.balance
        
    });

    it("Authorized user can withdraw from FT wallet [wallet-api]", async () => {
        withdrawWalletRequest = {
            amount: 10,
            paymentMethodId: creditCard.id
        };

        const withdrawWalletResp = await WalletsAPI.withdrawToWallet(accessToken, wallet.id, withdrawWalletRequest);
        expect(withdrawWalletResp.status).toEqual(ResponseCode.Ok);
        expect(withdrawWalletResp.body.isSucceeded).toEqual(true);

        wallet.balance = wallet.balance - withdrawWalletRequest.amount;

        const getWalletsResp = await WalletsAPI.getAllWallets(accessToken, currency1);
        const verifyWallet = (getWalletsResp.body).find((x: getWalletResponse) => x.currency === currency1)!;
        expect(verifyWallet.balance).toEqual(wallet.balance);
    });


    it("Authorized user cannot withdraw FT wallet using system wallet [wallet-api]", async () => {
        const getAllWalletsResp = await WalletsAPI.getAllWallets(accessToken, currency1);
        const initialWallet = (getAllWalletsResp.body).find((x: getWalletResponse) => x.currency === currency1)!;

        const metalWallet = (getAllWalletsResp.body).find((x: getWalletResponse) => x.currency === currency1)!;

        withdrawWalletRequest = {
            amount: 10,
            paymentMethodId: metalWallet.id
        };

        const withdrawWalletResp = await WalletsAPI.withdrawToWallet(accessToken, wallet.id, withdrawWalletRequest);
        expect(withdrawWalletResp.status).toEqual(ResponseCode.Badrequest);
        expect(getValidationDetails(withdrawWalletResp)).toBeOneOf([`Record not found with following properties. PaymentMethodId: ${withdrawWalletRequest.paymentMethodId}`, `Record not found with following properties. paymentMethodId: ${withdrawWalletRequest.paymentMethodId}`])
        const getVerifyWalletsResp = await WalletsAPI.getAllWallets(accessToken, currency1);
        const verifyWallet = (getVerifyWalletsResp.body).find((x: getWalletResponse) => x.currency === currency1)!;
        expect(initialWallet.balance).toEqual(verifyWallet.balance)
    });


    it("Authorized user cannot withdraw from FT wallet more that max allowed money amount [wallet-api]", async () => {
        withdrawWalletRequest = {
            amount: overTopUpAmount,
            paymentMethodId: creditCard.id
        };

        const withdrawWalletResp = await WalletsAPI.withdrawToWallet(accessToken, wallet.id, withdrawWalletRequest);
        expect(withdrawWalletResp.status).toEqual(ResponseCode.Badrequest);
    });

    it("Authorized user cannot withdraw from FT wallet more that less allowed money amount [wallet-api]", async () => {
        withdrawWalletRequest = {
            amount: lessTopUpAmount,
            paymentMethodId: creditCard.id
        };

        const withdrawWalletResp = await WalletsAPI.withdrawToWallet(accessToken, wallet.id, withdrawWalletRequest);
        expect(withdrawWalletResp.status).toEqual(ResponseCode.Badrequest);
    });

    it("Authorized user cannot withdraw from FT wallet to FT wallet [wallet-api]", async () => {
        withdrawWalletRequest = {
            amount: 1,
            paymentMethodId: wallet2.id
        };

        const withdrawWalletResp = await WalletsAPI.withdrawToWalletUnAuth(wallet.id, withdrawWalletRequest);
        expect(withdrawWalletResp.status).toEqual(ResponseCode.Unauthorized);
    });
});