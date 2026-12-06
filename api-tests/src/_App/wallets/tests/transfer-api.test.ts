import { describe, expect } from '@jest/globals';
import { cognitoAuthenticator } from '../../../helpers/utils/cognito_auth';
import { WalletsAPI } from '../walletsAPI';
import {
  colorPrint,
  userPoolId,
  cognitoClientId,
  secondUserName,
  secondUserPassword,
  userPassword,
  notVerifiedUserName,
  walletUserName,
  currencyUSDT,
  currencyGLD,
  masterCard0009,
} from '../../../helpers/utils/env_vars';

import { usersAPI } from '../../users/usersAPI';
import { getWalletsResponse } from '../wallets';
import { randomString } from '../../../helpers/commands';
import { purchaseMTHelper } from '../../../helpers/wallets/walletsHelper';
import { addCreditCardHelper } from '../../../helpers/creditCards/creditCardsHelper';

// //running another user id grab test
describe('api tests', () => {
  const userName = walletUserName;
  let accessToken: string;
  let secondAccessToken: string;
  let NotVerifiedAccessToken: string;
  const currency = currencyUSDT;
  const coin = currencyGLD;

  beforeAll(async () => {
    const cognitoAuth = cognitoAuthenticator.getInstance(
      userPoolId,
      cognitoClientId
    );
    accessToken = await cognitoAuth.SignIn(userName, userPassword);
    secondAccessToken = await cognitoAuth.SignIn(
      secondUserName,
      secondUserPassword
    );
    NotVerifiedAccessToken = await cognitoAuth.SignIn(
      notVerifiedUserName,
      secondUserPassword
    );
  });

  it('Authorized user can transfer MT to an unverified user [wallet-api]', async () => {
    
    const getAllWalletsResp = await WalletsAPI.getAllWallets(accessToken, currency);
    const verifyWallet = (getAllWalletsResp.body).find((x: getWalletsResponse) => x.currency === currencyGLD)!;
    const balance = verifyWallet.balance;
    if (balance < 0.20){
      addCreditCardHelper(accessToken, masterCard0009)
      purchaseMTHelper(accessToken, 1, currencyUSDT, "GLD", masterCard0009)} 
    const getUserId = await usersAPI.getMyDetails(NotVerifiedAccessToken);
    expect(getUserId.status).toEqual(200);

    const NotVerifiedUserId = getUserId.body.id;
    await colorPrint(`second user id is: ${NotVerifiedUserId}`);

    const SendGldDataPayload = {
      amount: 0.01,
      currency: currencyGLD,
      externalTransactionId: null,
      recipientUserId: NotVerifiedUserId,
      //savedRecipient: false
    };

    const response = await WalletsAPI.sendGLD(accessToken, SendGldDataPayload);
    console.log(response.body)
    expect(response.status).toEqual(200);

  });

  it('Authorized user can transfer MT [wallet-api]', async () => {
    const getUserId = await usersAPI.getMyDetails(secondAccessToken);
    expect(getUserId.status).toEqual(200);

    const secondUserId = getUserId.body.id;
    await colorPrint(`second user id is: ${secondUserId}`);

    const SendGldDataPayload = {
      amount: 0.01,
      currency: currencyGLD,
      externalTransactionId: null,
      recipientUserId: secondUserId,
      savedRecipient: false
    };

    const response = await WalletsAPI.sendGLD(accessToken, SendGldDataPayload);
    console.log(response.body)
    expect(response.status).toEqual(200);
  });

  it('Unverified user can transfer MT [wallet-api]', async () => {
    const getUserId = await usersAPI.getMyDetails(secondAccessToken);
    expect(getUserId.status).toEqual(200);

    const secondUserId = getUserId.body.id;
    await colorPrint(`second user id is: ${secondUserId}`);

    const SendGldDataPayload = {
      amount: 0.01,
      currency: currencyGLD,
      externalTransactionId: null,
      recipientUserId: secondUserId,
    };

    const response = await WalletsAPI.sendGLD(
      NotVerifiedAccessToken,
      SendGldDataPayload
    );
    console.log(response.body)
    expect(response.status).toEqual(200);
  });

  it('Authorized user cannot transfer more MT than available on balance [wallet-api]', async () => {
    const getUserId = await usersAPI.getMyDetails(secondAccessToken);
    expect(getUserId.status).toEqual(200);

    const secondUserId = getUserId.body.id;
    await colorPrint(`second user id is: ${secondUserId}`);

    const getAllWalletsResp = await WalletsAPI.getAllWallets(
      accessToken,
      currency
    );
    const verifyWallet = getAllWalletsResp.body.find(
      (x: getWalletsResponse) => x.currency === coin
    )!;
    const balanceplus100 = verifyWallet.balance + 100;

    const SendGldDataPayload = {
      amount: balanceplus100,
      currency: currencyGLD,
      externalTransactionId: null,
      recipientUserId: secondUserId,
      // savedRecipient: false
    };

    const response = await WalletsAPI.sendGLD(accessToken, SendGldDataPayload);
    expect(response.status).toEqual(400);
  });

  it('Authorized user cannot transfer MT amount lower than 0 [wallet-api]', async () => {
    const getUserId = await usersAPI.getMyDetails(secondAccessToken);
    expect(getUserId.status).toEqual(200);

    const secondUserId = getUserId.body.id;
    await colorPrint(`second user id is: ${secondUserId}`);

    const SendGldDataPayload = {
      amount: -100,
      currency: currencyGLD,
      externalTransactionId: null,
      recipientUserId: secondUserId,
      // savedRecipient: false
    };

    const response = await WalletsAPI.sendGLD(accessToken, SendGldDataPayload);
    expect(response.status).toEqual(400);
  });

  it('Authorized user cannot transfer MT to invalid user [wallet-api]', async () => {
    const secondUserId = randomString(20);
    await colorPrint(`second user id is: ${secondUserId}`);

    const SendGldDataPayload = {
      amount: 100,
      currency: currencyGLD,
      externalTransactionId: null,
      recipientUserId: secondUserId,
      // savedRecipient: false
    };

    const response = await WalletsAPI.sendGLD(accessToken, SendGldDataPayload);
    expect(response.status).toEqual(400);
  });

  it('Authorized user cannot transfer MT with incorrect payload [wallet-api]', async () => {
    const getUserId = await usersAPI.getMyDetails(accessToken);
    expect(getUserId.status).toEqual(200);

    const secondUserId = getUserId.body.id;
    await colorPrint(`second user id is: ${secondUserId}`);

    const SendGldDataPayload = {
      amount: 0.2,
      currency: 'GLDf',
      externalTransactionId: null,
      recipientUserId: secondUserId,
      savedRecipient: false
    };

    const response = await WalletsAPI.sendGLD(secondAccessToken, SendGldDataPayload);
    expect(response.status).toEqual(400);
  });
});
