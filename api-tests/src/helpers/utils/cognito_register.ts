import {
  CognitoUserPool,
  CognitoUserAttribute,
  CognitoUser }                     from 'amazon-cognito-identity-js';
import {
  userPoolId,
  cognitoClientId, 
  colorPrint }                      from './env_vars';


const poolData = {
  UserPoolId: userPoolId,
  ClientId: cognitoClientId
};


const userPool = new CognitoUserPool(poolData);


export async function registerUser(
    username: string,
    password: string,
    email:    string
  ) {
    await colorPrint(`registering new user with name: ${username}`)
    const attributeList: CognitoUserAttribute[] = [
      new CognitoUserAttribute({
        Name: 'email',
        Value: email,
      }),
    ];
    userPool.signUp(username, password, attributeList, [], () => {})
}



export async function confirmRegistration(
  username: string,
  verificationCode: string
) {
  await colorPrint(`confirming registration of user with name: ${username}`)
  const userData = {
    Username: username,
    Pool: userPool,
  };

  const cognitoUser = new CognitoUser(userData);
  cognitoUser.confirmRegistration(verificationCode, true, () => {});
}