import request from 'supertest';
import { colorPrint, walletUrl } from '../../helpers/utils/env_vars';
import {
  addCreditCardClientRequest,
  addCreditCardWorldpayRequest,
  responseCardType,
} from './creditCards';

export class CreditCardsAPI {
  static async getCreditCards(accessToken: string) {
    return await request(walletUrl)
      .get('/api/v1/myCreditCards')
      .set('authorization', `Bearer ${accessToken}`)
      .then((resp) => ({
        status: resp.status,
        body: resp.body as responseCardType[],
      }));
  }

  static async addCreditCardWorldPay(
    addCreditCardWorldpayRequest: addCreditCardWorldpayRequest
  ) {
    return await request('https://try.access.worldpay.com')
      .post('/verifiedTokens/sessions')
      .send(addCreditCardWorldpayRequest)
      .set(
        'content-type',
        'application/vnd.worldpay.verified-tokens-v1.hal+json'
      );
  }

  static async addCreditCardClient(
    accessToken: string,
    addCreditCardClientRequest: addCreditCardClientRequest
  ) {
    return await request(walletUrl)
      .post('/api/v1/myCreditCards')
      .set('authorization', `Bearer ${accessToken}`)
      .send(addCreditCardClientRequest)
      .then((resp) => ({
        status: resp.status,
        body: resp.body as responseCardType,
      }));
  }

  static async deleteCreditCard(accessToken: string, creditCardId: string) {
    return await request(walletUrl)
      .delete(`/api/v1/myCreditCards/${creditCardId}`)
      .set('authorization', `Bearer ${accessToken}`);
  }
}
