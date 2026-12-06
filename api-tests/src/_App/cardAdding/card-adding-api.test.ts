import { cognitoAuthenticator } from "../../helpers/utils/cognito_auth";

import { 
    cognitoClientId, 
    userPassword, 
    userPoolId, 
    commonApiTestsCard 
} from "../../helpers/utils/env_vars";

import { addCreditCardHelper} from "../../helpers/creditCards/creditCardsHelper";

const users = [
    "qa.user+loadtests0@example.com",
    "qa.user+loadtests1@example.com",
    "qa.user+loadtests2@example.com",
    "qa.user+loadtests3@example.com",
    "qa.user+loadtests4@example.com",
    "qa.user+loadtests5@example.com",
    "qa.user+loadtests6@example.com",
    "qa.user+loadtests7@example.com",
    "qa.user+loadtests8@example.com",
    "qa.user+loadtests9@example.com",
    "qa.user+loadtests10@example.com"
]

describe('Loadtests users cards readding', () => {

    it("Loadtests user can add a credit card [top_up_test]", async () => {
        const cognitoAuth               = cognitoAuthenticator.getInstance(userPoolId, cognitoClientId)
        const addCard                   = commonApiTestsCard;
        let accessToken: Array<string>  = []
        for (const user of users) {
            accessToken.push(await cognitoAuth.SignIn(user, userPassword));
        }
        await addCreditCardHelper(accessToken, addCard)
    });

});
