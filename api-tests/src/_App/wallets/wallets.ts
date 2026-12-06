export interface getWalletsResponse {
    balance: number,
    balanceInFiatCurrency: number,
    currency: string,
    id: string,
    lowerLimit: number,
    upperLimit: number,
}

export interface depositWalletResponse {
    errorCode: string,
    isSucceeded: boolean,
    paymentReference: string,
    providerType: string,
    requiresFurtherAction: boolean,
    response: {
        jwt: string,
        reference: string,
        url: string
    },
    transactionCurrency: string | null,
    transactionFee: number,
    transactionId: string,
    transactionUserId: string,
    transactionValue: string
}

export interface depositWalletRequest {
    amount: number,
    paymentMethodId: string
}

export interface withdrawWalletRequest {
    paymentMethodId: string
    amount: number,
}

export interface withdrawWalletResp {
    errorCode: string,
    isSucceeded: boolean,
    paymentReference: string,
    providerType: string,
    requiresFurtherAction: boolean,
    response: {
        jwt: string,
        reference: string,
        url: string
    },
    transactionCurrency: string | null,
    transactionFee: number,
    transactionId: string,
    transactionUserId: string,
    transactionValue: string
}
