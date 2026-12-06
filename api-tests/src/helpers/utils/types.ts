export type responseCardType = {
    id: string,
    brand: string,
    fullBrandName: string,
    last4: string,
    cardHolder: string,
    expiryMonth: number,
    expiryYear: number,
    tokenExpiryDate: string,
    isExpired: boolean,
    paymentProvider: string,
    isTemporary: boolean,
    upperLimit: number,
    lowerLimit: number
}

export type cardType        = {
    "cardNumber": number,
    "cardExpiryDate": object,
    "cvc": string,
    "owner": string 
}

export type walletType = {
    id: string,
    currency: string,
    balance: number,
    upperLimit: number,
    lowerLimit: number,
    balanceInFiatCurrency: number,
    balanceInBaseFiatCurrency: number 
}