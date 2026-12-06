import { cognitoAuthenticator } from "../../../helpers/utils/cognito_auth";
import { cognitoClientId, currencyAUDT, currencyUSDT, getValidationDetails, masterCard0009, masterCard4444, maxSystemLimit, minSystemLimit, overTopUpAmount, ResponseCode, userName, userPassword, userPoolId, walletDepositUserName, walletUserName, worldpayIdentity } from "../../../helpers/utils/env_vars";
import { depositWalletRequest, getWalletsResponse as getWalletResponse } from "../wallets";
import { CreditCardsAPI } from '../../creditCards/creditCardsAPI';
import { WalletsAPI } from '../walletsAPI';
import { responseCardType } from "../../creditCards/creditCards";
import { addCreditCardHelper, removeAllCreditCards } from "../../../helpers/creditCards/creditCardsHelper";


describe('Deposit Fiat Tokens API tests', () => {
    const usCurrency = currencyUSDT;
    const auCurrency = currencyAUDT;

    let accessToken: string;
    let depositWalletRequest: depositWalletRequest;
    let creditCard: responseCardType;
    let wallet: getWalletResponse;
    const userName = walletDepositUserName;

    beforeAll(async () => {
        const cognitoAuth   = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        accessToken         = await cognitoAuth.SignIn(userName, userPassword);
        // get all credit cards list and clear it
        await removeAllCreditCards(accessToken);

        // add(worldpay&client) a credit card for deposit test usage
        const addCard = masterCard4444;
        await addCreditCardHelper(accessToken, addCard)

        // get added CC data
        const getAllCardsResp = await CreditCardsAPI.getCreditCards(accessToken);
        creditCard = (getAllCardsResp.body).find((x: responseCardType) => x.cardHolder === addCard.owner)!;

        // get wallets list
        const getWalletsResp = await WalletsAPI.getAllWallets(accessToken, usCurrency);
        wallet = (getWalletsResp.body).find((x: getWalletResponse) => x.currency === usCurrency)!;
    });

    it("Authorized user can deposit FT wallet [wallet-api]", async () => {
        depositWalletRequest = {
            amount: 100,
            paymentMethodId: creditCard.id
        };

        const depositWalletResp = await WalletsAPI.depositWallet(accessToken, wallet.id, depositWalletRequest);
        expect(depositWalletResp.status).toEqual(ResponseCode.Ok);
        expect(depositWalletResp.body.isSucceeded).toEqual(true);

        wallet.balance = wallet.balance + depositWalletRequest.amount;

        const getWalletsResp = await WalletsAPI.getAllWallets(accessToken, usCurrency);
        const verifyWallet = (getWalletsResp.body).find((x: getWalletResponse) => x.currency === usCurrency)!;
        expect(verifyWallet.balance).toEqual(wallet.balance);
    });

    it("Authorized user cannot deposit FT wallet more than the exceeded limit [wallet-api]", async () => {
        depositWalletRequest = {
            amount: overTopUpAmount,
            paymentMethodId: creditCard.id
        };

        const getAllWalletsResp = await WalletsAPI.getAllWallets(accessToken, usCurrency);
        const initialWallet = (getAllWalletsResp.body).find((x: getWalletResponse) => x.currency === usCurrency)!;

        const depositWalletResp = await WalletsAPI.depositWallet(accessToken, wallet.id, depositWalletRequest);
        expect(depositWalletResp.status).toEqual(ResponseCode.Badrequest);
        // expect(getValidationDetails(depositWalletResp)).toEqual(`Maximum transaction amount supported is ${maxSystemLimit} ${usCurrency}.`)

        const getVerifyWalletsResp = await WalletsAPI.getAllWallets(accessToken, usCurrency);
        const verifyWallet = (getVerifyWalletsResp.body).find((x: getWalletResponse) => x.currency === usCurrency)!;
        expect(initialWallet.balance).toEqual(verifyWallet.balance);
    });

    it("Authorized user cannot deposit FT wallet less the limit [wallet-api]", async () => {
        depositWalletRequest = {
            amount: 0,
            paymentMethodId: creditCard.id
        };

        const getAllWalletsResp = await WalletsAPI.getAllWallets(accessToken, usCurrency);
        const initialWallet = (getAllWalletsResp.body).find((x: getWalletResponse) => x.currency === usCurrency)!;

        const depositWalletResp = await WalletsAPI.depositWallet(accessToken, wallet.id, depositWalletRequest);
        expect(depositWalletResp.status).toEqual(ResponseCode.Badrequest);
        // expect(getValidationDetails(depositWalletResp)).toEqual(`Minimum transaction amount supported is ${minSystemLimit} ${usCurrency}.`)

        const getVerifyWalletsResp = await WalletsAPI.getAllWallets(accessToken, usCurrency);
        const verifyWallet = (getVerifyWalletsResp.body).find((x: getWalletResponse) => x.currency === usCurrency)!;
        expect(initialWallet.balance).toEqual(verifyWallet.balance);
    });

    it("Authorized user cannot deposit FT wallet using system wallet [wallet-api]", async () => {
        const getAllWalletsResp = await WalletsAPI.getAllWallets(accessToken, usCurrency);
        const initialWallet = (getAllWalletsResp.body).find((x: getWalletResponse) => x.currency === usCurrency)!;

        const metalWallet = (getAllWalletsResp.body).find((x: getWalletResponse) => x.currency === auCurrency)!;

        depositWalletRequest = {
            amount: 1,
            paymentMethodId: metalWallet.id
        };

        const depositWalletResp = await WalletsAPI.depositWallet(accessToken, wallet.id, depositWalletRequest);
        expect(depositWalletResp.status).toEqual(ResponseCode.Badrequest);
        // expect(getValidationDetails(depositWalletResp)).toEqual(`Record not found with following properties. PaymentMethodId: ${depositWalletRequest.paymentMethodId}`)

        const getVerifyWalletsResp = await WalletsAPI.getAllWallets(accessToken, usCurrency);
        const verifyWallet = (getVerifyWalletsResp.body).find((x: getWalletResponse) => x.currency === usCurrency)!;
        expect(initialWallet.balance).toEqual(verifyWallet.balance);
    });
});
