import { describe, expect } from '@jest/globals';
import { cognitoAuthenticator } from '../../../helpers/utils/cognito_auth';
import { getLastMailCode } from '../../../helpers/utils/mail_checker';
import { registerUser, confirmRegistration } from '../../../helpers/utils/cognito_register';
import { commonAPI } from '../commonAPI'
import {
    colorPrint,
    userPoolId,
    cognitoClientId,
    mailUser,
    mailPassword,
    mailHost,
    newUserName,
    newUserPassword,
    newUserEmail,
    userPinCode,
    userPhoneNum,
    accountType,
    sysName,
    mailPort,
    approvedDocuments,
} from '../../../helpers/utils/env_vars';

import { useraccountUrlGetRequestAuthorized } from '../../../helpers/utils/requests';

//running user registration flow test
describe('running user sign up tests...', () => {

    it("should register user and complete signup flow [useraccount-api]", async () => {
        registerUser(newUserName, newUserPassword, newUserEmail)
            .then((cognitoUser) => { });

        const sleepTimeout = 20000;
        await new Promise(resolve => setTimeout(resolve, sleepTimeout));
        const lastCode = await getLastMailCode(mailUser, mailPassword, mailHost, mailPort);
        await colorPrint(String(lastCode));
        if (lastCode != null) {
            confirmRegistration(newUserName, lastCode);
        }

        await new Promise(resolve => setTimeout(resolve, 1000));

        //login here
        const cognitoAuth = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        const newAccessToken = await cognitoAuth.SignIn(newUserName, newUserPassword)

        let getNewUserDetailsRequest = await useraccountUrlGetRequestAuthorized(newAccessToken, '/api/v1/Users/mydetails', {})

        expect(getNewUserDetailsRequest.body.email).toBe(newUserName)

        await commonAPI.addPinToNewUser(newAccessToken, { "pinCode": userPinCode })

        await colorPrint(userPhoneNum)
        
        await commonAPI.addPhoneNumToNewUser(newAccessToken, { "phoneNumber": userPhoneNum })

        await commonAPI.addTypeToNewUser(newAccessToken, { "userType": accountType })

        await commonAPI.addApprovedDocumentsToNewUser(newAccessToken, approvedDocuments)

        await commonAPI.addSystemNameToNewUser(newAccessToken, { "systemName": sysName })

        const getAvatarListRequest = await commonAPI.getAvatarForNewUser(newAccessToken)

        const avatarforsignup = getAvatarListRequest.body[0].id

        await commonAPI.addAvatarToNewUser(newAccessToken, { "avatarId": avatarforsignup })

        await new Promise(resolve => setTimeout(resolve, 1000));
        getNewUserDetailsRequest = await commonAPI.getMyDetails(newAccessToken)
        expect(getNewUserDetailsRequest.status).toEqual(200)
        expect(getNewUserDetailsRequest.body.email).toBe(newUserName)
    }, 70000)
}); 