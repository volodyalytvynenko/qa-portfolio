import request from 'supertest';
import { currencyAUDT, currencyGLD, orderManagementUrl } from '../../helpers/utils/env_vars';
import { getCurrentGLDPriceResponse, getOrderDetailsResponse, metalTokenTransactionRequest, purchaseMetalTokenResponse } from './orderManagement';

export class OrderManagementAPI {
    static async getCurrentGLDPrice(accessToken: string, currency: string) {
        return await request(orderManagementUrl)
            .get(`/api/v1/Products/price?currency=${currency}&ProductName=${currencyGLD}&IsBuy=true`)
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as getCurrentGLDPriceResponse
            }));
    }

    static async getProducts(accessToken: string) {
        return await request(orderManagementUrl)
            .get(`/api/v1/Products`)
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as getCurrentGLDPriceResponse
            }));
    }

    static async getChart(accessToken: string) {
        return await request(orderManagementUrl)
            .get(`/api/v1/Reports/portfolioChart`)
            .query(`ProductName=${currencyGLD}&TimeRangeType=Month&FiatCurrency=${currencyAUDT}`)
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as getCurrentGLDPriceResponse
            }));
    }


    static async purchaseMetalToken(accessToken: string, puchaseGLDRequest: metalTokenTransactionRequest) {
        return await request(orderManagementUrl)
            .post('/api/v1/smartCoinOrders/purchase')
            .set('authorization', `Bearer ${accessToken}`)
            .send(puchaseGLDRequest)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as purchaseMetalTokenResponse
            }));
    }

    static async confirmPurchaseMetalToken(accessToken: string, orderId: string) {
        return await request(orderManagementUrl)
            .put(`/api/v1/smartCoinOrders/purchase/${orderId}/confirm`)
            .set('authorization', `Bearer ${accessToken}`)
            .send({})
            .then((resp) => ({
                status: resp.status,
                body: resp.body as purchaseMetalTokenResponse
            }));
    }

    static async getOrderDetails(accessToken: string, orderId: string) {
        return await request(orderManagementUrl)
            .get(`/api/v1/smartCoinOrders/${orderId}`)
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body as getOrderDetailsResponse
            }));
    }

    static async getOrderStatus(accessToken: string, orderId: string) {
        return await request(orderManagementUrl)
            .get(`/api/v1/smartCoinOrders/status/${orderId}`)
            .set('authorization', `Bearer ${accessToken}`)
            .then((resp) => ({
                status: resp.status,
                body: resp.body
            }));
    }

    static async sellOutMetalToken(accessToken: string, requestBody: metalTokenTransactionRequest) {
        return await request(orderManagementUrl)
            .post('/api/v1/smartCoinOrders/sale/')
            .set('authorization', `Bearer ${accessToken}`)
            .send(requestBody)
            .then((resp) => ({
                status: resp.status,
                body: resp.body
            }));
    }
}