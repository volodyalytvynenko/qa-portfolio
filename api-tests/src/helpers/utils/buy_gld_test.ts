import { describe, expect, beforeAll }          from '@jest/globals';
import { cognitoAuthenticator }                 from './cognito_auth';
import { getGLDBalance }                        from './get_gld_balance';
import { responseCardType,
         walletType }                           from './types';

import {
    userPoolId,
    cognitoClientId,
    userName,
    userPassword,
    colorPrint,
    adminUserName,
    adminUserPass,
    overdraftCheckEnabled, 
    currencyUSDT,
    currencyGLD}                     from './env_vars';

import { 
    walletUrlGetRequestAuthorized,
    ordermanagementUrlPostRequestAuthorized,
    ordermanagementUrlPutRequestAuthorized,
    ordermanagementUrlGetRequestAuthorized }    from './requests';


export const buyGLDTest = async () => {
let     accessToken: string;
let     currentGLDBalanceAtStart: number;
let     currentGLDBalanceAtEnd: any;
let     adminAccessToken: string;
const   beyondMaxBalanceIncrease = 1.9;
const   targetBalanceIncrease = 0.3;
const   sleepTimeout = 5000;


await colorPrint(`testing with user: ${userName}`);

    describe("buy/sell GLD", () => {
    
        beforeAll(async () => {
            const cognitoAuth   = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
            accessToken         = await cognitoAuth.SignIn(userName, userPassword);
            adminAccessToken    = await cognitoAuth.SignIn(adminUserName, adminUserPass);
        });


        it("should test to buy GLD with more then allowed amount", async () => {
            
            await colorPrint("getting payment method id for GLD purchase")
            const getWalletId = await walletUrlGetRequestAuthorized(accessToken, '/api/v1/wallets', {})
            .expect(200);
        
            const wallets  = getWalletId.body;
            const walletId = await (wallets.filter((wallet: walletType) => wallet.currency === "USDT"))[0].id;

            await colorPrint(`payment method id is ${walletId}`)
            
            const GLDDataPayload = {
                paymentMethod: 'Deposit',
                PaymentMethodId: walletId,
                quantity: beyondMaxBalanceIncrease,
                fiatCurrency: currencyUSDT,
                smartCoin: currencyGLD,
            };

            await colorPrint(`buying GLD with more then allowed amount (${beyondMaxBalanceIncrease})`)
            const response = await ordermanagementUrlPostRequestAuthorized(accessToken, '/api/v1/smartCoinOrders/purchase', GLDDataPayload)
            .expect(400)
        
        }, 300000);

        it("should test to buy GLD with allowed amount", async () => {
            
            await colorPrint("getting payment method id for GLD purchase")
            const getWalletId = await walletUrlGetRequestAuthorized(accessToken, '/api/v1/wallets', {})
            .expect(200);
        
            const wallets  = getWalletId.body;
            const walletId = await (wallets.filter((wallet: walletType) => wallet.currency === "USDT"))[0].id;

            await colorPrint(`payment method id is ${walletId}`)
            
            const GLDDataPayload = {
                paymentMethod: 'Deposit',
                PaymentMethodId: walletId,
                quantity: targetBalanceIncrease,
                fiatCurrency: 'USDT',
                smartCoin: 'GLD',
                forceConfirm: true
            };


            await colorPrint(`buying GLD with allowed amount (${targetBalanceIncrease})`)
            const response = await ordermanagementUrlPostRequestAuthorized(accessToken, '/api/v1/smartCoinOrders/purchase', GLDDataPayload)
            .expect([200, 202])
            const orderId = response.body.id
            
            await colorPrint("waiting 5 seconds to let api to confirm order")
            await new Promise(resolve => setTimeout(resolve, sleepTimeout));
            
        
            await colorPrint(`checking order: ${orderId} status`)
            const pollingInterval = 10000; 
            const getOrderStatus = await ordermanagementUrlGetRequestAuthorized(accessToken, `/api/v1/smartCoinOrders/status/${orderId}`, {})
            .expect([200, 202]);
    

            let currentGLDOrderStatus = getOrderStatus.body.status;
            
    
            await colorPrint(`wainting for order ${orderId} to be processed`)
            while (currentGLDOrderStatus !== 'Failed' && currentGLDOrderStatus !== "Executed") {
                await new Promise(resolve => setTimeout(resolve, pollingInterval));
                
                const getOrderStatusResponse = await ordermanagementUrlGetRequestAuthorized(accessToken, `/api/v1/smartCoinOrders/status/${orderId}`, {})
                .expect([200, 202]);


                currentGLDOrderStatus = getOrderStatusResponse.body.status;


                await colorPrint(`current order status is: ${currentGLDOrderStatus}`);

                if (currentGLDOrderStatus === "Executed" && overdraftCheckEnabled === 'true') {
                    await colorPrint('processing overdraft check')
                    const getWalletreport = await walletUrlGetRequestAuthorized(adminAccessToken, '/api/v1/wallets/validateWalletBalances', {})
                    .expect(200)
                    expect(getWalletreport.body.generalCheck.OverdraftCheck).toBe("Passed")
                    expect(getWalletreport.body.metalBalancesCheck.Gold).toBe("Passed")
                    expect(getWalletreport.body.fiatBalancesCheck.USDT).toBe("Passed")
                    expect(getWalletreport.body.fiatBalancesCheck.AUDT).toBe("Passed")
                    expect(getWalletreport.body.smartCoinBalancesCheck.GLD).toBe("Passed")
                   
                } 
            }


            await colorPrint("checking balance after order execution")
            currentGLDBalanceAtEnd = await getGLDBalance(accessToken);

            const expectedBalance = (currentGLDBalanceAtStart + targetBalanceIncrease).toFixed(2);
            expect(parseFloat(currentGLDBalanceAtEnd.toFixed(2))).toEqual(parseFloat(expectedBalance));

            await colorPrint(`your GLD balance after operations is: ${currentGLDBalanceAtEnd}`)

        }, 300000);
    });

    describe.each([
        ['negative tests' ,    currentGLDBalanceAtEnd + 1,  [400, 404]],
        ['api tests',    0.1,                         [200, 202]]

    ])('%s', (describe, amount, expected) => {
        
        let accessToken: string;
            
        beforeAll(async () => {
            const cognitoAuth   = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
            accessToken         = await cognitoAuth.SignIn(userName, userPassword);
        });
        it('should test sell GLD request', async () => {
            const getCardId =  await walletUrlGetRequestAuthorized(accessToken, '/api/v1/myCreditCards', {})
            .expect(200);

            await colorPrint("getting wallet id for GLD sale")
            const getWalletId = await walletUrlGetRequestAuthorized(accessToken, '/api/v1/wallets', {})
            .expect(200);
        
            const wallets  = getWalletId.body;
            const walletId = await (wallets.filter((wallet: walletType) => wallet.currency === "USDT"))[0].id;

            await colorPrint(`target wallet id is ${walletId}`)
    
            const sellGLDToUSDTDataPayload = {
                paymentMethod: 'Deposit',
                PaymentMethodId: walletId,
                quantity: amount,
                fiatCurrency: 'USDT',
                smartCoin: 'GLD',
            }

            await colorPrint("selling GLD to USDT")
            const sellToUSDTResponse =  await ordermanagementUrlPostRequestAuthorized(accessToken, '/api/v1/smartCoinOrders/sale', sellGLDToUSDTDataPayload)
            .expect(expected)
            expect(sellToUSDTResponse.body.errors).toBeDefined
        });
    });
};

