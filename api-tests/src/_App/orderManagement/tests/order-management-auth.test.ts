
import { cognitoClientId, currencyGLD, currencyUSDT, emptyGUID, envName, getKycValidationDetails, kycValidationError, notVerifiedUserName, ResponseCode, secondUserPassword, userName, userPassword, userPoolId } from '../../../helpers/utils/env_vars';
import { metalTokenTransactionRequest } from '../orderManagement';
import { OrderManagementAPI } from '../orderManagementAPI';
import { cognitoAuthenticator } from '../../../helpers/utils/cognito_auth';
import { WalletsAPI } from '../../wallets/walletsAPI';
import { getWalletsResponse } from '../../wallets/wallets';

const itif = (condition: boolean) => condition ? it : it.skip;

const currency = currencyUSDT;

describe('Authorized user Ordermanagement API tests', () => {
    let accessToken: string;

    beforeAll(async () => {
        const cognitoAuth = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        accessToken = await cognitoAuth.SignIn(userName, userPassword);
    });

    it("Authorized user can get GLD price [ordermanagement-api, metalexchange-api]", async () => {
        const resp = await OrderManagementAPI.getCurrentGLDPrice(accessToken, currency);
        expect(resp.status).toEqual(ResponseCode.Ok);
    });

    it("Authorized user can get chart [ordermanagement-api, metalexchange-api]", async () => {
        const resp = await OrderManagementAPI.getChart(accessToken);
        expect(resp.status).toEqual(ResponseCode.Ok);
    });

    it("Authorized user can get order status  [ordermanagement-api, metalexchange-api]", async () => {
        const resp = await OrderManagementAPI.getOrderStatus(accessToken, emptyGUID);
        expect(resp.status).toEqual(ResponseCode.Badrequest);
    });

    it("Authorized user can get list of products [ordermanagement-api, metalexchange-api]", async () => {
        const resp = await OrderManagementAPI.getProducts(accessToken);
        expect(resp.status).toEqual(ResponseCode.Ok);
    });

    
});

describe('Unauthenticated user Ordermanagement API tests', () => {
    const accessToken = '';

    it("Unauthenticated user cannot execute purchase MT order  [ordermanagement-api, metalexchange-api]", async () => {
        const resp = await OrderManagementAPI.purchaseMetalToken(accessToken, <metalTokenTransactionRequest>{});
        expect(resp.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot confirm MT order  [ordermanagement-api, metalexchange-api]", async () => {
        const resp = await OrderManagementAPI.confirmPurchaseMetalToken(accessToken, emptyGUID);
        expect(resp.status).toEqual(ResponseCode.Unauthorized);
    });
    
    
    itif(envName === "dev")("Unauthenticated user cannot get order details  [ordermanagement-api, metalexchange-api]", async () => {
        const resp = await OrderManagementAPI.getOrderDetails(accessToken, emptyGUID);
        expect(resp.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot get order status  [ordermanagement-api, metalexchange-api]", async () => {
        const resp = await OrderManagementAPI.getOrderStatus(accessToken, emptyGUID);
        expect(resp.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot sellout MT  [ordermanagement-api, metalexchange-api]", async () => {
        const resp = await OrderManagementAPI.sellOutMetalToken(accessToken, <metalTokenTransactionRequest>{});
        expect(resp.status).toEqual(ResponseCode.Unauthorized);
    });
});

describe('Unverified KYC user Ordermanagement API tests', () => {
    const coin = currencyGLD;
    let NotVerifiedAccessToken: string;
    let wallet: getWalletsResponse;
    let requestBody: metalTokenTransactionRequest;

    beforeAll(async () => {
        const cognitoAuth = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        NotVerifiedAccessToken = await cognitoAuth.SignIn(notVerifiedUserName, secondUserPassword);
        const walletsResp = await WalletsAPI.getAllWallets(NotVerifiedAccessToken, currency);
        wallet = (walletsResp.body).find((x: getWalletsResponse) => x.currency === currency)!;
        requestBody = {
            fiatCurrency: currency,
            paymentMethod: 'Deposit',
            paymentMethodId: wallet.id,
            quantity: 0.1,
            smartCoin: coin,
            forceConfirm: true
        }
    });

    it("Unverified user cannot execute purchase MT order  [ordermanagement-api, metalexchange-api]", async () => {
        const resp = await OrderManagementAPI.purchaseMetalToken(NotVerifiedAccessToken, requestBody);
        expect(resp.status).toEqual(ResponseCode.Badrequest);
        expect(getKycValidationDetails(resp)).toEqual(kycValidationError);
    });


    itif(envName === "dev")("Unverified user cannot get order details  [ordermanagement-api, metalexchange-api]", async () => {
        const resp = await OrderManagementAPI.getOrderDetails(NotVerifiedAccessToken, emptyGUID);
        expect(resp.status).toEqual(ResponseCode.Unauthenticated);
    });
    

    it("Unverified user cannot sellout MT  [ordermanagement-api, metalexchange-api]", async () => {
        const resp = await OrderManagementAPI.sellOutMetalToken(NotVerifiedAccessToken, requestBody);
        expect(resp.status).toEqual(ResponseCode.Badrequest);
        expect(getKycValidationDetails(resp)).toEqual(kycValidationError);
    });
});


