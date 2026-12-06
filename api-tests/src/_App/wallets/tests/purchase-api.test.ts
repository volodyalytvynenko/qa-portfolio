import { adminUserName, adminUserPass, cognitoClientId, colorPrint, currencyGLD, currencyUSDT, getValidationDetails, masterCard0009, maxSystemLimit, ordermanagementUserName, overdraftCheckEnabled, overTopUpAmount, ResponseCode, userPassword, userPoolId, getCurrencyValidationDetails, ordermanagementApiTestsCard, envName, walletApiTestsCard } from "../../../helpers/utils/env_vars";
import { getWalletsResponse as getWalletResponse } from "../wallets";
import { depositWalletHelper } from "../../../helpers/wallets/walletsHelper";
import { OrderManagementAPI } from '../../orderManagement/orderManagementAPI';
import { metalTokenTransactionRequest } from "../../orderManagement/orderManagement";
import { WalletsAPI } from '../walletsAPI';
import { CreditCardsAPI } from '../../creditCards/creditCardsAPI';
import { responseCardType } from "../../creditCards/creditCards";
import { cognitoAuthenticator } from "../../../helpers/utils/cognito_auth";
import { Decimal } from "decimal.js"

describe('Wallet Purchase API tests', () => {
    const currency = currencyUSDT;
    const coin = currencyGLD;
    const creditCard = walletApiTestsCard;
    const userName = ordermanagementUserName; 

    let walletFT: getWalletResponse;
    let accessToken: string;
    let adminAccessToken: string;
    let orderId: string;
    let amountMT: number;
    let amountFT: number;

    beforeAll(async () => {
        const cognitoAuth = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        accessToken = await cognitoAuth.SignIn(userName, userPassword); 
        walletFT = await depositWalletHelper(accessToken, currency, creditCard);
    });
    
    it('Authorized user can purchase MT using system wallet as a payment method [wallet-api, ordermanagement-api, metalexchange-api]', async () => {
      // get initial state of MT wallet
      const cognitoAuth = cognitoAuthenticator.getInstance(
        userPoolId,
        cognitoClientId
      );
      amountMT = 0;
      amountFT = 60;
      const getAllWalletResp = await WalletsAPI.getAllWallets(
        accessToken,
        currency
      );
      const initialWallet = getAllWalletResp.body.find(
        (x: getWalletResponse) => x.currency === coin
      )!;
      let resultBalance: Decimal;
      let convertedGLDAmount: Decimal;
  
      const puchaseGLDRequestOLD = {
        fiatCurrency: currency,
        paymentMethod: 'Deposit',
        paymentMethodId: walletFT.id,
        quantity: 1,
        smartCoin: coin,
        forceConfirm: true
      };

      const puchaseGLDRequest = {
        fiatCurrency: currency,
        paymentMethod: 'Deposit',
        paymentMethodId: walletFT.id,
        quantity: amountFT,
        quantityCurrencyType: 'FiatToken',
        smartCoin: coin,
        forceConfirm: true
      };
  
      // purchase MT
      if (envName !== "dev") {
        const purchaseMTResponse = await OrderManagementAPI.purchaseMetalToken(
          accessToken,
          puchaseGLDRequestOLD
        );

        console.log(purchaseMTResponse.body)
        orderId = purchaseMTResponse.body.id;
        expect(purchaseMTResponse.status).toEqual(ResponseCode.Accepted);

      } else {

        const purchaseMTResponse = await OrderManagementAPI.purchaseMetalToken(
          accessToken,
          puchaseGLDRequest);

        console.log(purchaseMTResponse.body)
        orderId = purchaseMTResponse.body.id;
        expect(purchaseMTResponse.status).toEqual(ResponseCode.Accepted);
      }

      let currentGLDOrderStatus = (
        await OrderManagementAPI.getOrderStatus(accessToken, orderId)
      ).body;
      
  
      // wait until order will be executed or failed
      while ( currentGLDOrderStatus !== 'Failed' && currentGLDOrderStatus !== 'Executed' ) {
        await new Promise((resolve) => setTimeout(resolve, 10000));
  
        accessToken = await cognitoAuth.SignIn(userName, userPassword);
  
        const getOrderStatusResponse = await OrderManagementAPI.getOrderStatus(
          accessToken,
          orderId
        );
        expect(getOrderStatusResponse.status).toEqual(ResponseCode.Ok);
  
        currentGLDOrderStatus = getOrderStatusResponse.body.status;
        convertedGLDAmount = getOrderStatusResponse.body.quantity;
        resultBalance = new Decimal(initialWallet.balance).plus(
          convertedGLDAmount
        );
        const resultBalanceConverted: number = resultBalance.toNumber();
  
        //right after order has been executed/failed to get and verify wallet balance
        if (currentGLDOrderStatus === 'Executed') {
          const getAllWalletsResp = await WalletsAPI.getAllWallets(
            accessToken,
            currency
          );
          const verifyWallet = getAllWalletsResp.body.find(
            (x: getWalletResponse) => x.currency === coin
          )!;
          expect(verifyWallet.balance).toEqual(resultBalanceConverted);
          await colorPrint(
            'your balance: ',
            verifyWallet.balance,
            'expected balance: ',
            resultBalanceConverted
          );
  
          const walletBalance = new Decimal(verifyWallet.balance);
          const maxDecimalPlaces = 10;
          expect(walletBalance.dp() <= maxDecimalPlaces).toBeTruthy();
        }
      }
    });
  

    it("Authorized user can purchase MT using Credit Card as a payment method [wallet-api, ordermanagement-api, metalexchange-api]", async () => {
        const cognitoAuth = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        // get initial state of MT wallet
        amountMT = 1.1;
        const getAllWalletResp = await WalletsAPI.getAllWallets(accessToken, currency);
        const initialWallet = (getAllWalletResp.body).find((x: getWalletResponse) => x.currency === coin)!;
        let resultBalance : Decimal

        const getAllCardsResp = await CreditCardsAPI.getCreditCards(accessToken);
        const creditCardResp = (getAllCardsResp.body).find((x: responseCardType) => x.last4 == (creditCard.cardNumber.toString()).slice(-4))!;

        const puchaseGLDRequest: metalTokenTransactionRequest = {
            fiatCurrency: currency,
            paymentMethod: 'Card',
            paymentMethodId: creditCardResp.id,
            quantity: amountMT,
            smartCoin: coin,
            forceConfirm: true
        }
        resultBalance = new Decimal(initialWallet.balance).plus(puchaseGLDRequest.quantity);
         const resultBalanceConverted: number = resultBalance.toNumber();

        // purchase MT
        const purchaseMTResponse = await OrderManagementAPI.purchaseMetalToken(accessToken, puchaseGLDRequest);
        orderId = purchaseMTResponse.body.id;
        expect(purchaseMTResponse.status).toEqual(ResponseCode.Accepted);

        let currentGLDOrderStatus = (await OrderManagementAPI.getOrderStatus(accessToken, orderId)).body;

        // wait until order will be executed or failed
        while (currentGLDOrderStatus !== 'Failed' && currentGLDOrderStatus !== "Executed") {
          accessToken = await cognitoAuth.SignIn(userName, userPassword)
          await new Promise(resolve => setTimeout(resolve, 10000));

          const getOrderStatusResponse = (await OrderManagementAPI.getOrderStatus(accessToken, orderId));
          expect(getOrderStatusResponse.status).toEqual(ResponseCode.Ok);

          currentGLDOrderStatus = getOrderStatusResponse.body.status;

          // right after order has been executed/failed to get and verify wallet balance 
          if (currentGLDOrderStatus === "Executed") {
            const getAllWalletsResp = await WalletsAPI.getAllWallets(accessToken, currency);
            const verifyWallet = (getAllWalletsResp.body).find((x: getWalletResponse) => x.currency === coin)!;
            expect(verifyWallet.balance).toEqual(resultBalanceConverted);
            await colorPrint("your balance: ", verifyWallet.balance , "expected balance: ", resultBalanceConverted)

            
            const walletBalance = new Decimal(verifyWallet.balance);
            const maxDecimalPlaces = 10;
            expect(walletBalance.dp() <= maxDecimalPlaces).toBeTruthy();
          }
        }

        if (overdraftCheckEnabled === 'true' && currentGLDOrderStatus === "Executed") {
          await colorPrint('processing overdraft check')
            adminAccessToken = await cognitoAuth.SignIn(adminUserName, adminUserPass)
            const getWalletreport = await WalletsAPI.overdraftCheck(adminAccessToken)
            expect(getWalletreport.body.generalCheck.OverdraftCheck).toBe("Passed")
            expect(getWalletreport.body.metalBalancesCheck.Gold).toBe("Passed")
            expect(getWalletreport.body.fiatBalancesCheck.USDT).toBe("Passed")
            expect(getWalletreport.body.fiatBalancesCheck.AUDT).toBe("Passed")
            expect(getWalletreport.body.smartCoinBalancesCheck.GLD).toBe("Passed")
        }
    });

    it("Authorized user cannot purchase MT more than exceeding limit [wallet-api, ordermanagement-api, metalexchange-api]", async () => {
        // get initial state of MT wallet
        const overLimit = overTopUpAmount;
        const getAllWalletResp = await WalletsAPI.getAllWallets(accessToken, currency);
        const initialWallet = (getAllWalletResp.body).find((x: getWalletResponse) => x.currency === coin)!;

        const getAllCardsResp = await CreditCardsAPI.getCreditCards(accessToken);
        const creditCardResp = (getAllCardsResp.body).find((x: responseCardType) => x.last4 == (creditCard.cardNumber.toString()).slice(-4))!;

        const puchaseGLDRequest: metalTokenTransactionRequest = {
            fiatCurrency: currency,
            paymentMethod: 'Deposit',
            paymentMethodId: creditCardResp.id,
            quantity: overLimit,
            smartCoin: coin,
            forceConfirm: true
        }

        // purchase MT
        const purchaseMTResponse = await OrderManagementAPI.purchaseMetalToken(accessToken, puchaseGLDRequest);
        orderId = purchaseMTResponse.body.id;
        expect(purchaseMTResponse.status).toEqual(ResponseCode.Badrequest);
        // expect(getValidationDetails(purchaseMTResponse)).toEqual(`Maximum transaction amount supported is ${maxSystemLimit} USDT.`)

        const getAllWalletsResp = await WalletsAPI.getAllWallets(accessToken, currency);
        const verifyWallet = (getAllWalletsResp.body).find((x: getWalletResponse) => x.currency === coin)!;
        expect(verifyWallet.balance).toEqual(initialWallet.balance);
    });

    it("Authorized user cannot purchase MT using MT wallet as a payment method [wallet-api, ordermanagement-api, metalexchange-api]", async () => {
        // get initial state of MT wallet
        amountMT = 1;
        const overLimit = overTopUpAmount;
        const getAllWalletResp = await WalletsAPI.getAllWallets(accessToken, currency);
        const initialWallet = (getAllWalletResp.body).find((x: getWalletResponse) => x.currency === coin)!;

        const puchaseGLDRequest: metalTokenTransactionRequest = {
            fiatCurrency: coin,
            paymentMethod: 'Deposit',
            paymentMethodId: initialWallet.id,
            quantity: amountMT,
            smartCoin: coin,
            forceConfirm: true
        }

        // purchase MT
        const purchaseMTResponse = await OrderManagementAPI.purchaseMetalToken(accessToken, puchaseGLDRequest);
        expect(purchaseMTResponse.status).toEqual(ResponseCode.Badrequest);
        expect(getCurrencyValidationDetails(purchaseMTResponse)).toEqual('Currency_Cannot_Be_Processed')
    });
});
