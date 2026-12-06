import request from 'supertest';
import { currencyGLD, usersUrl } from '../../helpers/utils/env_vars';
import {responseAvatarType,
        responseMyDetailsType,
        responseContactsType, 
        responseInfoDocsType,
        responseAnotherUsersDetailsType} from './users';

import { index3 } from '../../helpers/utils/env_vars';

export class usersAPI {
    static async getAvatar(accessToken: string) {
        return await request(usersUrl)
            .get("/api/v1/Avatars")
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as responseAvatarType[]
            }));
    }

    static async getMyDetails(secondAccessToken: string) {
        return await request(usersUrl)
            .get("/api/v1/Users/mydetails")
            .set('authorization', `Bearer ${secondAccessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as responseMyDetailsType
            }));
    }

    static async postNewContact(accessToken: string, secondUserId: string) {
        return await request(usersUrl)
            .post("/api/v1/Contacts")
            .set('authorization', `Bearer ${accessToken}`)
            .send({ "contactId": secondUserId });
    }

    static async getContacts(accessToken: string) {
        return await request(usersUrl)
            .get("/api/v1/Contacts")
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as responseContactsType[]
            }));
    }

    static async getInfoDocumentsPurchase(accessToken: string) {
        return await request(usersUrl)
            .get("/api/v1/InfoDocuments/Purchase")
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as responseInfoDocsType
            }));
    }

    static async getInfoDocumentsSale(accessToken: string) {
        return await request(usersUrl)
            .get("/api/v1/InfoDocuments/Sale")
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as responseInfoDocsType
            }));
    }

    static async getInfoDocumentsDeposit(accessToken: string) {
        return await request(usersUrl)
            .get("/api/v1/InfoDocuments/Deposit")
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as responseInfoDocsType
            }));
    }

    static async getInfoDocumentsTransfer(accessToken: string) {
        return await request(usersUrl)
            .get("/api/v1/InfoDocuments/Transfer")
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as responseInfoDocsType
            }));
    }

    static async getTermsDocs(accessToken: string) {
        return await request(usersUrl)
            .get("/api/v1/TermsDocuments")
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as responseInfoDocsType
            }));
    }

    static async putNewNickname(accessToken: string) {
        return await request(usersUrl)
            .put("/api/v1/Users/")
            .set('authorization', `Bearer ${accessToken}`)
            .send({"alterName": "hardxcore" + index3})
    }

    static async getAnotherUserDetails(accessToken: string, secondUserId: string) {
        return await request(usersUrl)
            .get(`/api/v1/Users/${secondUserId}/details`)
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as responseAnotherUsersDetailsType
            }));
    }

    static async  postEmailDetails(userName: string) {
        return await request(usersUrl)
            .post('/api/v1/Users/validate/email')
            .send({"email": userName})
    }


    static async getMyInvestmentsDocsWithQuery (accessToken: string, query: string) {
        return await request(usersUrl)
            .get(`/api/v1/Users/myInvestmentCertificate/${currencyGLD}`)
            .set('authorization', `Bearer ${accessToken}`)
            .query(query)
    }

    static async getMaintenanceModeStatus (accessToken: string) {
        return await request(usersUrl)
            .get('/api/v1/SystemMonitoringCenter/checkMaintenanceModeStatus')
            .set('authorization', `Bearer ${accessToken}`)
    }
}
