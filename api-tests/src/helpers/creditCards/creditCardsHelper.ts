import { worldpayIdentity } from '../utils/env_vars';
import { CreditCardsAPI } from '../../_App/creditCards/creditCardsAPI';
import {
  creditCardstr,
  responseCardType,
} from '../../_App/creditCards/creditCards';


export async function addCreditCardWithoutDeletionHelper(accessToken: string | Array<string>, cardToAdd: creditCardstr, expectValue: number = 200): Promise<responseCardType> {
  if (typeof(accessToken) == "string") {
    accessToken = [accessToken]
  }
  const verifiedCards: Array<responseCardType> = [];

  for (const at of accessToken) {
    const addCreditCardWorldpayRequest = {
      cardExpiryDate: cardToAdd.cardExpiryDate,
      cardNumber: cardToAdd.cardNumber,
      cvc: cardToAdd.cvc,
      identity: worldpayIdentity,
    };

    const worldPayResp = await CreditCardsAPI.addCreditCardWorldPay(
      addCreditCardWorldpayRequest
    );
    expect(worldPayResp.status).toEqual(201);

    const addCreditCardClientRequest = {
      cardHolder: '3ds1-not-enrolled',
      id: worldPayResp.body._links['verifiedTokens:session'].href,
      isTemporary: false,
      paymentMethodType: 'CreditCard',
      paymentProvider: 'Worldpay'
    };

    const clientResp = await CreditCardsAPI.addCreditCardClient(at, addCreditCardClientRequest);
    expect(clientResp.status).toEqual(expectValue);

    await new Promise(resolve => setTimeout(resolve, 5000));
    
    const getCardsResp = await CreditCardsAPI.getCreditCards(at);
    const verifyCard = getCardsResp.body.filter(
      (x: responseCardType) => x.last4 === String(cardToAdd.cardNumber).slice(-4)
    );
    expect(verifyCard.length).toEqual(1);
    verifiedCards.push(verifyCard[verifyCard.length - 1]);
  }
  return verifiedCards[0]
}


export async function addCreditCardHelper(accessToken: string | Array<string>, cardToAdd: creditCardstr, expectValue: number = 200): Promise<responseCardType> {
  await   removeCreditCardIfExists(accessToken, cardToAdd.cardNumber); 
  return  addCreditCardWithoutDeletionHelper(accessToken, cardToAdd, expectValue);
}


export async function removeAllCreditCards(accessToken: string) {
  const getCardsResp = await CreditCardsAPI.getCreditCards(accessToken);
  for (const card of getCardsResp.body) {
    await CreditCardsAPI.deleteCreditCard(accessToken, card.id);
  }
  await new Promise(resolve => setTimeout(resolve, 5000));
}


export async function removeCreditCardIfExists(accessToken: string | Array<string>, cardNumber: number): Promise<void> {
  // determine if function is used for single user or multi users
  if (typeof(accessToken) == "string") {
    accessToken = [accessToken]
  }
  // launching cycle through users access tokens
  for (const at of accessToken) {
    const getCardsResp  = await CreditCardsAPI.getCreditCards(at);
    const targetCards   = getCardsResp.body.filter((x: responseCardType) => x.last4 === String(cardNumber).slice(-4));

    for (const card of targetCards) {
      await CreditCardsAPI.deleteCreditCard(at, card.id);
    } 
  }
  await new Promise(resolve => setTimeout(resolve, 30000));
}
