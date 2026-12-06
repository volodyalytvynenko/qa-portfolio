import { cognitoClientId, currencyGLD, currencyUSDT, getCurrencyValidationDetails, masterCard4444, maxSystemLimit, overTopUpAmount, ResponseCode, userName, userPassword, userPoolId, getValidationDetails, masterCard0009, worldpayIdentity, colorPrint, visa0000, walletApiTestsCard } from "../../../helpers/utils/env_vars";
import { cognitoAuthenticator } from '../../../helpers/utils/cognito_auth';
import { metalTokenTransactionRequest } from "../../orderManagement/orderManagement";
import { getWalletsResponse } from "../wallets";
import { WalletsAPI } from '../walletsAPI';
import { OrderManagementAPI } from "../../orderManagement/orderManagementAPI";
import { depositWalletHelper, purchaseMTHelper } from "../../../helpers/wallets/walletsHelper";
import { CreditCardsAPI } from '../../creditCards/creditCardsAPI';
import { addCreditCardHelper } from "../../../helpers/creditCards/creditCardsHelper";


describe('Sellout MT API tests', () => {
    let accessToken: string;
    let walletId: any;
    let selloutRequestBody: any;

    const currency = currencyUSDT;
    const purchaseQuantity = 1;
    const saleQuantity = 0.2;
    const metalToken = currencyGLD;
    const creditCard = walletApiTestsCard;

    beforeAll(async () => {
        const cognitoAuth = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        accessToken = await cognitoAuth.SignIn(userName, userPassword);
        await depositWalletHelper(accessToken, currency, creditCard);
        await purchaseMTHelper(accessToken, purchaseQuantity, currency, metalToken, creditCard);
    });


    it('Authorized user can sell-out MT [wallet-api, ordermanagement-api, metalexchange-api]', async () => {
        const cognitoAuth = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        selloutRequestBody = {
            fiatCurrency: currency,
            paymentMethod: 'Deposit',
            paymentMethodId: walletId,
            quantity: saleQuantity,
            smartCoin: metalToken
        }
        const getAllWalletsResp1 = await WalletsAPI.getAllWallets(accessToken, currency);
        const initialWallet = (getAllWalletsResp1.body).find((x: getWalletsResponse) => x.currency === metalToken)!;

        initialWallet.balance = initialWallet.balance - selloutRequestBody.quantity;

        const selloutResp = await OrderManagementAPI.sellOutMetalToken(accessToken, selloutRequestBody);
        const orderId = selloutResp.body.id;

        expect(selloutResp.status).toEqual(ResponseCode.Accepted);

        await new Promise(resolve => setTimeout(resolve, 5000));
        let currentGLDOrderStatus = (await OrderManagementAPI.getOrderStatus(accessToken, orderId)).body;

        // wait until order will be executed or failed
        while (currentGLDOrderStatus !== 'Failed' && currentGLDOrderStatus !== "Executed") {
            await new Promise(resolve => setTimeout(resolve, 10000));
            
            accessToken = await cognitoAuth.SignIn(userName, userPassword);

            const getOrderStatusResponse = (await OrderManagementAPI.getOrderStatus(accessToken, orderId));
            expect(getOrderStatusResponse.status).toEqual(ResponseCode.Ok);

            currentGLDOrderStatus = getOrderStatusResponse.body.status;

            // right after order has been executed/failed to get and verify wallet balance 
            if (currentGLDOrderStatus === "Executed") {
                const getAllWalletsResp2 = await WalletsAPI.getAllWallets(accessToken, currency);
                const verifyWallet = (getAllWalletsResp2.body).find((x: getWalletsResponse) => x.currency === metalToken)!;
                expect(parseFloat(verifyWallet.balance.toFixed(2))).toEqual(parseFloat(initialWallet.balance.toFixed(2)));
            }
        }
    });

    it('Authorized user cannot sell-out MT using MT wallet as a destination method [wallet-api, ordermanagement-api, metalexchange-api]', async () => {
        const getAllWalletsResp1 = await WalletsAPI.getAllWallets(accessToken, currency);
        const walletMT = (getAllWalletsResp1.body).find((x: getWalletsResponse) => x.currency === metalToken)!;

        selloutRequestBody = {
            fiatCurrency: metalToken,
            paymentMethod: 'Deposit',
            paymentMethodId: walletMT.id,
            quantity: saleQuantity,
            smartCoin: metalToken
        }
        const selloutResp = await OrderManagementAPI.sellOutMetalToken(accessToken, selloutRequestBody);

        expect(selloutResp.status).toEqual(ResponseCode.Badrequest);
        expect(getCurrencyValidationDetails(selloutResp)).toEqual('Currency_Cannot_Be_Processed')

        const getAllWalletsResp2 = await WalletsAPI.getAllWallets(accessToken, currency);
        const verifyWalletMt = (getAllWalletsResp2.body).find((x: getWalletsResponse) => x.currency === metalToken)!;
        expect(walletMT.balance).toEqual(verifyWalletMt.balance);
    });

    it('Authorized user cannot sell-out MT using Credit Card as a destination method [wallet-api, ordermanagement-api, metalexchange-api]', async () => {
        //start
        const addCard = visa0000;
        await addCreditCardHelper(accessToken, addCard)
        
        const getAllWalletsResp1 = await WalletsAPI.getAllWallets(accessToken, currency);
        const walletMT = (getAllWalletsResp1.body).find((x: getWalletsResponse) => x.currency === metalToken)!;
        
        const getCardsResp = await CreditCardsAPI.getCreditCards(accessToken);
        const card = getCardsResp.body[0];


        selloutRequestBody = {
            fiatCurrency: metalToken,
            paymentMethod: 'Card',
            paymentMethodId: card.id,
            quantity: saleQuantity,
            smartCoin: metalToken
        }
        const selloutResp = await OrderManagementAPI.sellOutMetalToken(accessToken, selloutRequestBody);

        expect(selloutResp.status).toEqual(ResponseCode.Badrequest);
        expect(getCurrencyValidationDetails(selloutResp)).toEqual('Currency_Cannot_Be_Processed')

        const getAllWalletsResp2 = await WalletsAPI.getAllWallets(accessToken, currency);
        const verifyWalletMt = (getAllWalletsResp2.body).find((x: getWalletsResponse) => x.currency === metalToken)!;
        expect(walletMT.balance).toEqual(verifyWalletMt.balance);
    });

    it('Authorized user cannot execute Sell-out MT order with amount more than exceed limit [wallet-api, ordermanagement-api, metalexchange-api]', async () => {
        const getAllWalletsResp1 = await WalletsAPI.getAllWallets(accessToken, currency);
        const walletMT = (getAllWalletsResp1.body).find((x: getWalletsResponse) => x.currency === metalToken)!;

        selloutRequestBody = {
            fiatCurrency: currency,
            paymentMethod: 'Deposit',
            paymentMethodId: walletMT.id,
            quantity: overTopUpAmount,
            smartCoin: metalToken
        }
        const selloutResp = await OrderManagementAPI.sellOutMetalToken(accessToken, selloutRequestBody);

        expect(selloutResp.status).toEqual(ResponseCode.Badrequest);
        // expect(getValidationDetails(selloutResp)).toEqual(`Maximum transaction amount supported is ${maxSystemLimit} USDT.`)

        const getAllWalletsResp2 = await WalletsAPI.getAllWallets(accessToken, currency);
        const verifyWalletMt = (getAllWalletsResp2.body).find((x: getWalletsResponse) => x.currency === metalToken)!;
        expect(walletMT.balance).toEqual(verifyWalletMt.balance);
    });
});
