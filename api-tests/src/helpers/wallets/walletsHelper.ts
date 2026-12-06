import { addCreditCardHelper, removeAllCreditCards } from "../creditCards/creditCardsHelper";
import { ResponseCode, colorPrint } from "../utils/env_vars";
import { creditCardstr, responseCardType } from "../../_App/creditCards/creditCards";
import { CreditCardsAPI } from '../../_App/creditCards/creditCardsAPI';
import { WalletsAPI } from '../../_App/wallets/walletsAPI';
import { getWalletsResponse } from "../../_App/wallets/wallets";
import { metalTokenTransactionRequest } from "../../_App/orderManagement/orderManagement";
import { OrderManagementAPI } from "../../_App/orderManagement/orderManagementAPI";

export async function depositWalletHelper(accessToken: string, currency: string, cardToAdd: creditCardstr): Promise<any> {

    await addCreditCardHelper(accessToken, cardToAdd);

    const getAllCardsResp = await CreditCardsAPI.getCreditCards(accessToken);
    const creditCard = (getAllCardsResp.body).find((x: responseCardType) => x.last4 == (cardToAdd.cardNumber.toString()).slice(-4))!;

    // get wallet data
    const getWalletsResp = await WalletsAPI.getAllWallets(accessToken, currency);
    
    const depositWalet = (getWalletsResp.body).find((x: getWalletsResponse) => x.currency === currency)!;

    // deposit to FT wallet
    const depositWalletRequest = {
        amount: 100,
        paymentMethodId: creditCard.id
    };

    const depositWalletResp = await WalletsAPI.depositWallet(accessToken, depositWalet.id, depositWalletRequest);
    expect(depositWalletResp.status).toEqual(ResponseCode.Ok);
    expect(depositWalletResp.body.isSucceeded).toEqual(true);

    return depositWalet;
}

export async function purchaseMTHelper(accessToken: string, amountMT: number, currency: string, metalToken: string, paymentCard: creditCardstr) {
    try {
        // await removeAllCreditCards(accessToken);
        const card = await addCreditCardHelper(accessToken, paymentCard);

        // get initial state of MT wallet
        const getAllWalletResp = await WalletsAPI.getAllWallets(accessToken, currency);
        const initialWallet = (getAllWalletResp.body).find((x: getWalletsResponse) => x.currency === metalToken)!;

        const puchaseGLDRequest: metalTokenTransactionRequest = {
            fiatCurrency: currency,
            paymentMethod: 'Deposit',
            paymentMethodId: card.id,
            quantity: amountMT,
            smartCoin: metalToken,
            forceConfirm: true
        }

        initialWallet.balance = initialWallet.balance + puchaseGLDRequest.quantity;

        // purchase MT
        const purchaseMTResponse = await OrderManagementAPI.purchaseMetalToken(accessToken, puchaseGLDRequest);
        const orderId = purchaseMTResponse.body.id;
        expect(purchaseMTResponse.status).toEqual(ResponseCode.Accepted);

        let currentGLDOrderStatus = (await OrderManagementAPI.getOrderStatus(accessToken, orderId)).body;

        // wait until order will be executed or failed
        while (currentGLDOrderStatus !== 'Failed' && currentGLDOrderStatus !== "Executed") {
            await new Promise(resolve => setTimeout(resolve, 10000));

            const getOrderStatusResponse = (await OrderManagementAPI.getOrderStatus(accessToken, orderId));
            expect(getOrderStatusResponse.status).toEqual(ResponseCode.Ok);

            currentGLDOrderStatus = getOrderStatusResponse.body.status;

            // right after order has been executed/failed to get and verify wallet balance 
            if (currentGLDOrderStatus === "Executed") {
                const getAllWalletsResp = await WalletsAPI.getAllWallets(accessToken, currency);
                const verifyWallet = (getAllWalletsResp.body).find((x: getWalletsResponse) => x.currency === metalToken)!;
                expect(parseFloat(verifyWallet.balance.toFixed(2))).toEqual(parseFloat(initialWallet.balance.toFixed(2)));
            }
        }
    } catch (error) {
        console.error("Error during the Purchase MT precondition", error);
        throw error;
    }
}
