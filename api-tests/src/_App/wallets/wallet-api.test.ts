import { describe, expect, beforeAll } from '@jest/globals';
import { cognitoAuthenticator } from '../../helpers/utils/cognito_auth';
import { checkEstimatedFee, walletUrlGetRequestAuthorized } from '../../helpers/utils/requests';
import { depositWalletRequest, getWalletsResponse as getWalletResponse } from "./wallets";
import {
  userPoolId,
  cognitoClientId,
  userName,
  userPassword,
  secondUserName,
  secondUserPassword,
  colorPrint,
  commonApiTestsCard,
  currencyAUDT,
  currencyUSDT,
  masterCard4444,
  currencyGLD,
} from '../../helpers/utils/env_vars';
import { responseCardType, walletType } from '../../helpers/utils/types';
import { addCreditCardHelper, removeAllCreditCards } from '../../helpers/creditCards/creditCardsHelper';
import { WalletsAPI } from './walletsAPI';
import { CreditCardsAPI } from '../creditCards/creditCardsAPI';

// USDTAUDTPositiveNegativeTest();
describe('Running wallet-API tests...', () => {
  let secondAccessToken: string;
  let accessToken: string;
  let creditCard : any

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
   
    const addCard = commonApiTestsCard;
    await addCreditCardHelper(accessToken, addCard);

    // get added CC data
    const getAllCardsResp = await CreditCardsAPI.getCreditCards(accessToken);
    creditCard = (getAllCardsResp.body).find((x: responseCardType) => x.cardHolder === addCard.owner)!;
  });


  it('should check estimated fee [wallet-api]', async () => {
    const checkFeeResponse = await checkEstimatedFee(accessToken, creditCard.id)
    expect(checkFeeResponse.status).toEqual(200)
  });

  it('should get bank requisites [wallet-api]', async () => {
    await walletUrlGetRequestAuthorized(
      accessToken,
      '/api/v1/BankRequisites',
      {}
    )
      .expect(200)
      .then((response: any) => {
        expect(response.body[0]).toMatchObject({
          swiftCode: expect.any(String),
          iban: expect.any(String),
          name: expect.any(String),
          recipientName: expect.any(String),
          recipientCountry: expect.any(String),
          recipientAddress: expect.any(String),
        });
      });
  });

  it('should show my credit cards [wallet-api]', async () => {
    await walletUrlGetRequestAuthorized(
      accessToken,
      '/api/v1/myCreditCards',
      {}
    )
      .expect(200)
      .then(async (response: any) => {
        const cardDetails = response.body.filter(
          (responceCard: responseCardType) =>
            responceCard.last4 === String(commonApiTestsCard.cardNumber).slice(-4)
        );
        expect(cardDetails[0].last4).toBe(
          String(commonApiTestsCard.cardNumber).slice(-4)
        );
        await colorPrint('your card details is ' + response.body[0].brand);
      });
  });

  it('should get list of my transactions [wallet-api]', async () => {
    await walletUrlGetRequestAuthorized(
      accessToken,
      '/api/v1/transactions/myTransactions',
      {}
    )
      .set('authorization', `Bearer ${secondAccessToken}`)
      .expect(200)
      .then((response: any) => {
        expect(response.body[0]).toMatchObject({
          date: expect.any(String),
          currency: expect.any(String),
          transactionType: expect.any(String),
          value: expect.any(Number),
        });
      });
  });

  it('should show my wallets [wallet-api]', async () => {
    await walletUrlGetRequestAuthorized(accessToken, '/api/v1/wallets', {})
      .expect(200)
      .then((response: any) => {
        const resp = response.body;
        expect(response.body).toHaveLength(3);
        expect(resp[0].currency).toEqual(currencyGLD);
        expect(resp[1].currency).toEqual(currencyAUDT);
        expect(resp[2].currency).toEqual(currencyUSDT);
      });
  });

  it('should show my transactions only with GLD [wallet-api]', async () => {
    await walletUrlGetRequestAuthorized(accessToken, `/api/v1/Transactions/MyTransactions?OperationCurrencies=${currencyGLD}`, [])
      .expect(200)
  });

  it('should test specific transaction history for each wallet [wallet-api]', async () => {
    let wallets: Array<walletType>;
    await walletUrlGetRequestAuthorized(accessToken, '/api/v1/wallets', {})
      .expect(200)
      .then(async (response: any) => {
        wallets = response.body.map((item: { id: string }) => item.id);

        for (let i = 0; i < wallets.length; i++) {
          let type: string;
          // to change type of transaction history for MT & FT wallets
          if (i === 0) {
            type = 'Purchased';
          } else {
            type = 'Deposit';
          }

          await walletUrlGetRequestAuthorized(
            accessToken,
            `/api/v1/wallets/${wallets[i]}/transactions?TransactionType=${type}&PageNumber=1&PageSize=20`,
            {}
          ).expect(200);
        }
      });
  });
  // afterAll(async () => {
  //     removeAllCreditCards(accessToken);
  // });
});
