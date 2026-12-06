import { describe, expect, beforeAll } from '@jest/globals';
import { cognitoAuthenticator } from '../../../helpers/utils/cognito_auth';
import { ResponseCode, colorPrint, currencyUSDT, getKycValidationDetails, kycValidationError, notVerifiedUserName } from '../../../helpers/utils/env_vars'
import {
    userPoolId,
    cognitoClientId,
    userName,
    userPassword
} from '../../../helpers/utils/env_vars';
import { usersAPI } from '../usersAPI';

describe('Authorized user User Account API tests', () => {
    let accessToken: string;
    let unVerifiedAccessToken: string;
    const userName = "qa.user+3@example.com"
    beforeAll(async () => {
        const cognitoAuth     = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        accessToken           = await cognitoAuth.SignIn(userName, userPassword);
        unVerifiedAccessToken = await cognitoAuth.SignIn(notVerifiedUserName, userPassword)
    });

    it("Authorized user can get avatars list [useraccount-api]", async () => {
        const getAvatarResp = await usersAPI.getAvatar(accessToken)
        expect(getAvatarResp.status).toEqual(ResponseCode.Ok);
    });

    it("Authorized user can request a list of his contacts [useraccount-api]", async () => {
        const getContactsListRequest = await usersAPI.getContacts(accessToken)
        expect(getContactsListRequest.status).toEqual(ResponseCode.Ok);
    });

    it("Authorized user can get purchase info docs request [useraccount-api]", async () => {
        const getInfoDocsPurchaseRequest = await usersAPI.getInfoDocumentsPurchase(accessToken)
        expect(getInfoDocsPurchaseRequest.status).toEqual(ResponseCode.Ok);
        expect(getInfoDocsPurchaseRequest.body.title).toBe("Purchase")
    });

    it("Authorized user can get deposit info docs request [useraccount-api]", async () => {
        const getInfoDocsDepositRequest = await usersAPI.getInfoDocumentsDeposit(accessToken)
        expect(getInfoDocsDepositRequest.status).toEqual(ResponseCode.Ok);
        expect(getInfoDocsDepositRequest.body.title).toBe("Deposit")
    });

    it("Authorized user can get transfer info docs request [useraccount-api]", async () => {
        const getInfoDocsTransferRequest = await usersAPI.getInfoDocumentsTransfer(accessToken)
        expect(getInfoDocsTransferRequest.status).toEqual(ResponseCode.Ok);
        expect(getInfoDocsTransferRequest.body.title).toBe("Transfer")
    });

    it("Authorized user can get terms docs request [useraccount-api]", async () => {
        const getTermsDocsRequest = await usersAPI.getTermsDocs(accessToken)
        expect(getTermsDocsRequest.status).toEqual(ResponseCode.Ok);
        expect(getTermsDocsRequest.body.id).toBeDefined
    });

    it("Authorized user can get username data [useraccount-api]", async () => {
        const getUserNickName = await usersAPI.getMyDetails(accessToken)
        expect(getUserNickName.status).toEqual(ResponseCode.Ok);
    });

    it("Authorized user can get a GLD certificate [useraccount-api]", async () => {
        const getMyInvestmentDocs = await usersAPI.getMyInvestmentsDocsWithQuery(accessToken, `fiatCurrency=${currencyUSDT}`)
        expect(getMyInvestmentDocs.status).toEqual(ResponseCode.Ok)
    }, 50000);

    it("Unverified user cannot get a GLD certificate [useraccount-api]", async () => {
        const getMyInvestmentDocs = await usersAPI.getMyInvestmentsDocsWithQuery(unVerifiedAccessToken, `fiatCurrency=${currencyUSDT}`)
        expect(getMyInvestmentDocs.status).toEqual(ResponseCode.Badrequest)
        expect(getKycValidationDetails(getMyInvestmentDocs)).toEqual(kycValidationError);
    });
});

describe('Unauthenticated user User Account API tests', () => {
    let accessToken: string;

    it("Unauthenticated user cannot get avatars list [useraccount-api]", async () => {
        const getAvatarResp = await usersAPI.getAvatar(accessToken)
        expect(getAvatarResp.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot request a list of his contacts [useraccount-api]", async () => {
        const getContactsListRequest = await usersAPI.getContacts(accessToken)
        expect(getContactsListRequest.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot get purchase info docs request [useraccount-api]", async () => {
        const getInfoDocsPurchaseRequest = await usersAPI.getInfoDocumentsPurchase(accessToken)
        expect(getInfoDocsPurchaseRequest.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot get sale info docs request [useraccount-api]", async () => {
        const getInfoDocsSaleRequest = await usersAPI.getInfoDocumentsSale(accessToken)
        expect(getInfoDocsSaleRequest.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot get deposit info docs request [useraccount-api]", async () => {
        const getInfoDocsDepositRequest = await usersAPI.getInfoDocumentsDeposit(accessToken)
        expect(getInfoDocsDepositRequest.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot get transfer info docs request [useraccount-api]", async () => {
        const getInfoDocsTransferRequest = await usersAPI.getInfoDocumentsTransfer(accessToken)
        expect(getInfoDocsTransferRequest.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot get terms docs request [useraccount-api]", async () => {
        const getTermsDocsRequest = await usersAPI.getTermsDocs(accessToken)
        expect(getTermsDocsRequest.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot edit nickname [useraccount-api]", async () => {
        const editUserNickName = await usersAPI.putNewNickname(accessToken)
        expect(editUserNickName.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot get username data [useraccount-api]", async () => {
        const getUserNickName = await usersAPI.getMyDetails(accessToken)
        expect(getUserNickName.status).toEqual(ResponseCode.Unauthorized);
    });

    it("Unauthenticated user cannot trigger email validation [useraccount-api]", async () => {
        const checkIfEmailAvaliableForUse = await usersAPI.postEmailDetails(userName)
        expect(checkIfEmailAvaliableForUse.status).toEqual(200)
        expect(checkIfEmailAvaliableForUse.body.correlationId).toBeDefined
    });

    it("Unauthenticated user cannot get a GLD certificate [useraccount-api]", async () => {
        const getMyInvestmentDocs = await usersAPI.getMyInvestmentsDocsWithQuery(accessToken, `fiatCurrency= ${currencyUSDT}`)
        expect(getMyInvestmentDocs.status).toEqual(ResponseCode.Unauthorized)
    });
});