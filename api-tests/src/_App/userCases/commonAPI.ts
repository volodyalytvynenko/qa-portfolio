import request from 'supertest';
import { colorPrint, usersUrl, walletUrl } from '../../helpers/utils/env_vars';
import { responseMyDetailsType } from './common';

export class commonAPI {
    static async getMyDetails(secondAccessToken: string) {
        return await request(usersUrl)
            .get("/api/v1/Users/mydetails")
            .set('authorization', `Bearer ${secondAccessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as responseMyDetailsType
            }));
    }

    static async sendGLD(accessToken: string, SendGldDataPayload: object) {
        return await request(walletUrl)
            .post("/api/v1/Transfers")
            .set('authorization', `Bearer ${accessToken}`)
            .send(SendGldDataPayload)
    }

    static async addPinToNewUser(newAccessToken: string, payload: object) {
        return await request(usersUrl)
            .patch("/api/v1/Users/pinCode")
            .set('authorization', `Bearer ${newAccessToken}`)
            .send(payload)
    }

    static async addPhoneNumToNewUser(newAccessToken: string, payload: object) {
        return await request(usersUrl)
            .patch("/api/v1/Users/phoneNumber")
            .set('authorization', `Bearer ${newAccessToken}`)
            .send(payload)
    }

    static async addTypeToNewUser(newAccessToken: string, payload: object) {
        return await request(usersUrl)
            .patch("/api/v1/Users/type")
            .set('authorization', `Bearer ${newAccessToken}`)
            .send(payload)
    }

    static async addApprovedDocumentsToNewUser(newAccessToken: string, payload: object) {
        return await request(usersUrl)
            .patch("/api/v1/Users/approvedDocuments")
            .set('authorization', `Bearer ${newAccessToken}`)
            .send(payload)
    }

    static async addSystemNameToNewUser(newAccessToken: string, payload: object) {
        return await request(usersUrl)
            .patch("/api/v1/Users/systemName")
            .set('authorization', `Bearer ${newAccessToken}`)
            .send(payload)
    }

    static async getAvatarForNewUser(newAccessToken: string) {
        return await request(usersUrl)
            .get("/api/v1/Avatars")
            .set('authorization', `Bearer ${newAccessToken}`)
    }

    static async addAvatarToNewUser(newAccessToken: string, payload: object) {
        return await request(usersUrl)
            .patch("/api/v1/Users/avatar")
            .set('authorization', `Bearer ${newAccessToken}`)
            .send(payload)
    }
}

