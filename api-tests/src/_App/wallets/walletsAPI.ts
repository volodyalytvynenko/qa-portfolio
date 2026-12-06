
import request from 'supertest';
import { walletUrl } from '../../helpers/utils/env_vars';
import { depositWalletRequest, depositWalletResponse, getWalletsResponse, withdrawWalletRequest } from './wallets';

export class WalletsAPI {
    static async getAllWallets(accessToken: string, currency: string) {
        return await request(walletUrl)
            .get(`/api/v1/wallets?fiatCurrency=${currency}`)
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as getWalletsResponse[]
            }));
    }

    static async depositWallet(accessToken: string, walletId: string, depositRequest: depositWalletRequest) {
        return await request(walletUrl)
            .post(`/api/v1/wallets/${walletId}/deposit`)
            .set('authorization', `Bearer ${accessToken}`)
            .send(depositRequest)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as depositWalletResponse
            }));
    }

    static async withdrawToWallet(accessToken: string, walletId: string, withdrawRequest: withdrawWalletRequest) {
        return await request(walletUrl)
            .post(`/api/v1/wallets/${walletId}/withdraw`)
            .set('authorization', `Bearer ${accessToken}`)
            .send(withdrawRequest)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as depositWalletResponse
            }));
    }


    static async withdrawToWalletUnAuth( walletId: string, withdrawRequest: withdrawWalletRequest) {
        return await request(walletUrl)
            .post(`/api/v1/wallets/${walletId}/withdraw`)
            .send(withdrawRequest)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as depositWalletResponse
            }));
    }

    static async overdraftCheck(adminAccessToken: string) {
        return await request(walletUrl)
            .get("/api/v1/wallets/validateWalletBalances")
            .set('authorization', `Bearer ${adminAccessToken}`)
    }

    static async sendGLD(accessToken: string, SendGldDataPayload: object) {
        return await request(walletUrl)
            .post("/api/v1/Transfers")
            .set('authorization', `Bearer ${accessToken}`)
            .send(SendGldDataPayload)
    }
};
