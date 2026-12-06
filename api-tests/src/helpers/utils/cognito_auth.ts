import {
  CognitoUserPool,
  AuthenticationDetails,
  CognitoUserSession,
  CognitoUser,
} from 'amazon-cognito-identity-js';

import { colorPrint } from './env_vars';

type Session = {
  user: string;
  timestamp: number;
  token: string;
};

class authenticationService {
  userPoolId: string;
  cognitoClientId: string;
  _session: Session[];
  constructor(userPoolId: string, cognitoClientId: string) {
    this.userPoolId = userPoolId;
    this.cognitoClientId = cognitoClientId;
    this._session = [];
  }
  public async SignIn(login: string, pass: string): Promise<string> {
    const poolData = {
      UserPoolId: this.userPoolId,
      ClientId: this.cognitoClientId,
    };
    const userPool = new CognitoUserPool(poolData);

    const authenticationData = {
      Username: login,
      Password: pass,
    };
    const authenticationDetails = new AuthenticationDetails(authenticationData);

    const userData = {
      Username: login,
      Pool: userPool,
    };
    const cognitoUserToLogin = new CognitoUser(userData);
    const now = Date.now();

    const currentSessions = this._session.filter(
      (session: Session) =>
        session.user === login && now - session.timestamp < 250000
    );

    if (currentSessions.length === 0) {
      await colorPrint(`logging in user with name ${login} in cognito`);
      return new Promise<string>((resolve, reject) => {
        cognitoUserToLogin.authenticateUser(authenticationDetails, {
          onSuccess: (session: CognitoUserSession) => {
            const accessToken = session.getAccessToken().getJwtToken();
            resolve(accessToken);
            const userAuthSession: Session = {
              user: login,
              timestamp: now,
              token: accessToken,
            };
            this._session.push(userAuthSession);
          },
          onFailure: (err) => {
            reject(err);
          },
        });
      });
    } else {
      return currentSessions[0].token;
    }
  }
}

export class cognitoAuthenticator {
  private static instance: authenticationService | null = null;

  public static getInstance(
    userPoolId: string,
    cognitoClientId: string
  ): authenticationService {
    if (!cognitoAuthenticator.instance) {
      cognitoAuthenticator.instance = new authenticationService(
        userPoolId,
        cognitoClientId
      );
    }

    return cognitoAuthenticator.instance;
  }
}
