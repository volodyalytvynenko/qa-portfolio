import request              from 'supertest';
import { 
    walletUrl, 
    orderManagementUrl, 
    usersUrl }              from "./env_vars"
    

export function walletUrlGetRequestAuthorized(accessToken: string, link: string, payload: object): any {
    return request(walletUrl)
    .get(link)
    .set('authorization', `Bearer ${accessToken}`)
    .send(payload)
}

export function checkEstimatedFee(accessToken: string, paymentID: string): any {
    return request(walletUrl)
    .get("/api/v1/myCreditCards/"+paymentID+"/estimateFee")
    .set('authorization', `Bearer ${accessToken}`)
}

export function walletUrlPostRequestAuthorized(accessToken: string, link: string, payload: object): any {
    return request(walletUrl)
    .post(link)
    .set('authorization', `Bearer ${accessToken}`)
    .send(payload)
}

export function walletUrlDeleteRequestAuthorized(accessToken: string, link: string, payload: object): any {
    return request(walletUrl)
    .delete(link)
    .set('authorization', `Bearer ${accessToken}`)
    .send(payload)
}

export function ordermanagementUrlGetRequestAuthorized(accessToken: string, link: string, payload: object): any {
    return request(orderManagementUrl)
    .get(link)
    .set('authorization', `Bearer ${accessToken}`)
    .send(payload)
}

export function ordermanagementUrlGetRequestUnauthorizedWithQuery(link: string, queryPayload: object, payload: object): any {
    return request(orderManagementUrl)
    .get(link)
    .query(queryPayload)
    .send(payload)
}

export function ordermanagementUrlPostRequestAuthorized(accessToken: string, link: string, payload: object): any {
    return request(orderManagementUrl)
    .post(link)
    .set('authorization', `Bearer ${accessToken}`)
    .send(payload)
}

export function ordermanagementUrlPutRequestAuthorized(accessToken: string, link: string, payload: object): any {
    return request(orderManagementUrl)
    .put(link)
    .set('authorization', `Bearer ${accessToken}`)
    .send(payload)
}

export function useraccountUrlPutRequestAuthorized(accessToken: string, link: string, payload: object): any {
    return request(usersUrl)
    .put(link)
    .set('authorization', `Bearer ${accessToken}`)
    .send(payload)
}

export function useraccountUrlGetRequestAuthorized(accessToken: string, link: string, payload: object): any {
    return request(usersUrl)
    .get(link)
    .set('authorization', `Bearer ${accessToken}`)
    .send(payload)
}


export function useraccountUrlPostRequestAuthorized(accessToken: string, link: string, payload: object): any {
    return request(usersUrl)
    .post(link)
    .set('authorization', `Bearer ${accessToken}`)
    .send(payload)
}

export function useraccountUrlPostRequestUnauthorized(link: string, payload: object): any {
    return request(usersUrl)
    .post(link)
    .send(payload)
}

export function useraccountUrlPatchRequestAuthorized(accessToken: string, link: string, payload: object): any {
    return request(usersUrl)
    .patch(link)
    .set('authorization', `Bearer ${accessToken}`)
    .send(payload)
}

export function useraccountUrlGetRequestAuthorizedWithQuery(accessToken: string, link: string, payload: object): any {
    return request(usersUrl)
    .get(link)
    .set('authorization', `Bearer ${accessToken}`)
    .query(payload)
}