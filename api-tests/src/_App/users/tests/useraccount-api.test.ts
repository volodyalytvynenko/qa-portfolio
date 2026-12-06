import { describe, expect, beforeAll } from '@jest/globals';
import { cognitoAuthenticator } from '../../../helpers/utils/cognito_auth';
import {
  userPoolId,
  cognitoClientId,
  userName,
  userPassword,
  secondUserName,
  secondUserPassword,
  index3,
  ResponseCode,
  envName,
  colorPrint,
} from '../../../helpers/utils/env_vars';
import { usersAPI } from '../usersAPI';

describe('User Account API tests', () => {
  let accessToken: string;
  let secondAccessToken: string;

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
  });

  it('Authorized user can add a new contact [useraccount-api]', async () => {
    const getUserIdResp = await usersAPI.getMyDetails(secondAccessToken);

    const secondUserId = getUserIdResp.body.id;
    expect(secondUserId).toBeDefined;

    const postNewContactRequest = await usersAPI.postNewContact(
      accessToken,
      secondUserId
    );
    expect(postNewContactRequest.status).toEqual(ResponseCode.Ok);
  });

  it('Authorized user can get user short details data [useraccount-api]', async () => {
    const getUserId = await usersAPI.getMyDetails(secondAccessToken);
    expect(getUserId.status).toEqual(ResponseCode.Ok);

    const secondUserId = getUserId.body.id;
    expect(secondUserId).toBeDefined;

    const getUserShortDetails = await usersAPI.getAnotherUserDetails(
      accessToken,
      secondUserId
    );
    expect(getUserShortDetails.status).toEqual(ResponseCode.Ok);
    expect(getUserShortDetails.body.systemName).toBeDefined;
  });

  it('Authorized user can edit nickname [useraccount-api]', async () => {
    const editUserNickName = await usersAPI.putNewNickname(accessToken);
    expect(editUserNickName.status).toEqual(ResponseCode.Ok);

    const checkUserNickName = await usersAPI.getMyDetails(accessToken);
    expect(checkUserNickName.status).toEqual(ResponseCode.Ok);
    expect(checkUserNickName.body.systemName).toEqual('hardxcore' + index3);
  });

  it("Authorized user cannot get a GLD certificate with invalid query [useraccount-api]", async () => {
    const getMyInvestmentDocs = await usersAPI.getMyInvestmentsDocsWithQuery(accessToken ,("fiatCurrency = "))
    expect(getMyInvestmentDocs.status).toEqual(ResponseCode.Ok)
  });

  if (envName === "qa") {
    it ("Authorized user can get a maintenance-mode status [useraccount-api]", async () => {
      const getMaintenanceModeStatusRequest = await usersAPI.getMaintenanceModeStatus(accessToken)
      colorPrint(getMaintenanceModeStatusRequest.body)
      expect(getMaintenanceModeStatusRequest.status).toEqual(ResponseCode.Ok)
    })
  }
});
