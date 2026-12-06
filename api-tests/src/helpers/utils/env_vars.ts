export const build_number                 = String(Math.random())
export const randrom_number               = String(Math.random())
export const maxSystemLimit               = 100
export const minSystemLimit               = 0.2
export const overTopUpAmount              = 31000
export const lessTopUpAmount              = 0.0001
export const emptyGUID                    = "00000000-0000-0000-0000-000000000000";
export const index3                       = build_number.slice(-3)
export const index5                       = build_number.slice(-5)
export const index2                       = randrom_number.slice(-2)
export const index                        = build_number.slice(-2)
export const envName                      = process.env.ENV_NAME                       || "dev" 
export const currencyUSDT                 = process.env.US_CURRENCY                    || envName === "dev"? 'USDT' : 'USDW';
export const currencyAUDT                 = process.env.AU_CURRENCY                    || envName === "dev"? 'AUDT' : 'AUDW';
export const currencyGLD                  = process.env.MT_CURRENCY                    || envName === "dev"? 'GLD'  : 'GLDW';
export const userPoolId                   = process.env.USER_POOL_ID                   || "us-east-1_XXXXXXXXX" 
export const cognitoClientId              = process.env.COGNITO_CLIENT_ID              || "XXXXXXXXXXXXXXXXXXXXXXXXXX"
export const userName                     = process.env.USER_NAME                      || "qa.user+3@example.com"
export const userPassword                 = process.env.USER_PASSWORD                  || "CHANGE_ME"
export const notVerifiedUserName          = process.env.NOT_VERIFIED_USER_NAME         || "qa.user+notverified@example.com"
export const walletUserName               = process.env.WALLET_USER_NAME               || "qa.user+wallet@example.com"
export const ordermanagementUserName      = process.env.ORDERMANAGEMENT_USER_NAME      || "qa.user+ordermanagement@example.com"
export const creditcardsUserName          = process.env.CREDIT_CARDS_USER_NAME         || "qa.user+creditcards@example.com"
export const walletDepositUserName        = process.env.WALLET_DEPOSIT_USER_NAME       || "qa.user+walletdeposit@example.com"
export const secondUserName               = process.env.USER_NAME2                     || "qa.user@example.com"
export const secondUserPassword           = process.env.USER_PASSWORD2                 || "CHANGE_ME"
export const mailUser                     = process.env.MAIL_USER                      || "qa.user@example.com"
export const mailPassword                 = process.env.MAIL_PASSWORD                  || "CHANGE_ME"
export const mailHost                     = process.env.MAIL_HOST                      || "imap.example.com"
export const newUserName                  = process.env.NEW_USER_NAME                  || "qa.user+" + index5 + "@example.com"
export const newUserPassword              = process.env.NEW_USER_PASSWORD              || "CHANGE_ME"
export const newUserEmail                 = process.env.NEW_USER_MAIL                  || "qa.user+" + index5 + "@example.com"
export const userPinCode                  = process.env.USER_PIN                       || "000000"
export const userPhoneNum                 = process.env.PHONE_NUM                      || "+380 00 000" + " " + index + " " + index2
export const accountType                  = process.env.ACC_TYPE                       || "Personal"
export const sysName                      = process.env.SYS_NAME                       || "HXC"
export const worldpayIdentity             = process.env.WORLDPAY_IDENTITY              || "00000000-0000-0000-0000-000000000000"
export const mailPort                     = Number(process.env.MAIL_PORT)              || 993
export const rootDomainName               = process.env.DOMAIN_NAME                    || envName + ".example.test"
export const adminUserName                = process.env.ADMIN_NAME                     || "qa.admin+"+ envName +"admin@example.com"
export const adminUserPass                = process.env.ADMIN_PASS                     || "CHANGE_ME"
export const approvedDocuments            = {"listOfIds": ["00000000-0000-0000-0000-000000000000", "00000000-0000-0000-0000-000000000000"]}
export const orderManagementUrl           = "https://api.ordermanagement."   + rootDomainName
export const walletUrl                    = "https://api.wallet."            + rootDomainName
export const usersUrl                     = "https://api.useraccount."       + rootDomainName
export const blockChainFacadeUrl          = "https://api.blockchain-facade." + rootDomainName
export const kycUrl                       = "https://inquiry.withpersona.com"
export const overdraftCheckEnabled        = process.env.OVER_DRAFT_CHECK      || 'false'
export const kycValidationError           = "Action is limited. Please finalize KYC verification process to revoke limit.";

export const commonApiTestsCard  = {
    "cardNumber": 4242424242424242,
    "cardExpiryDate": {
        "month": 12,
        "year": 2034
    },
    "cvc": "123",
    "owner": "3ds1-not-enrolled" 
}


export const ordermanagementApiTestsCard = {
    "cardNumber": 4242424242424242,
    "cardExpiryDate": {
        "month": 12,
        "year": 2034
    },
    "cvc": "123",
    "owner": "3ds1-not-enrolled" 
}

export const walletApiTestsCard = {
    "cardNumber": 5454545454545454,
    "cardExpiryDate": {
        "month": 12,
        "year": 2034
    },
    "cvc": "123",
    "owner": "3ds1-not-enrolled" 
}

export const masterCard4444 = {
    cardNumber: 5555555555554444,
    cardExpiryDate: {
        month: 11,
        year: 2027
    },
    cvc: '555',
    owner: '3ds1-not-enrolled'
}

export const masterCard0009 = {
    cardNumber: 2221000000000009,
    cardExpiryDate: {
        month: 11,
        year: 2027
    },
    cvc: '555',
    owner: '3ds1-not-enrolled'
}

export const visa1111 = {
    cardNumber: 4444333322221111,
    cardExpiryDate: {
        month: 11,
        year: 2027
    },
    cvc: '555',
    owner: '3ds1-not-enrolled' 
}

export const visa0000 = {
    cardNumber: 4917610000000000,
    cardExpiryDate: {
        month: 11,
        year: 2027
    },
    cvc: '555',
    owner: '3ds1-not-enrolled' 
}

export const invalidIssuerVisa0000 = {
    cardNumber: 4917610000000000,
    cardExpiryDate: {
        month: 11,
        year: 2027
    },
    cvc: '555',
    owner: 'REFUSED15' 
}

export const expiredCard = {
    cardNumber: 4242424242424242,
    cardExpiryDate: {
        month: 12,
        year: 2022
    },
    cvc: "123",
    owner: "3ds1-not-enrolled" 
}

export async function colorPrint(...args: string[]|Object[]) {
    const concatenatedText = args.map(arg => {
        if (typeof arg === "object") {
            return JSON.stringify(arg);
        }
        return arg;
    }).join(' ');
    console.log('\x1B[1;93m[LOG] ' + concatenatedText + '\x1B[0m');
}

export enum ResponseCode {
    Ok = 200,
    Created = 201,
    Accepted = 202,
    NoContent = 204,
    Badrequest = 400,
    NotFound = 404,
    Unauthenticated = 403,
    Unauthorized = 401,
    ServiceUnavaliable = 500
}

export interface SupertestResponse<T> {
    body: T;
}

export function getValidationDetails(response: SupertestResponse<any>) {
    return (response.body as any).errors.Error[0];
}

export function getCurrencyValidationDetails(response: SupertestResponse<any>) {
    return (response.body as any).errors.Currency_Cannot_Be_Processed[0];
}

export function getKycValidationDetails(response: SupertestResponse<any>) {
    return (response.body as any).errors.User_Not_Verified[0];
}