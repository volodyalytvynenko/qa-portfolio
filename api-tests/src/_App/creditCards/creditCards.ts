export interface responseCardType {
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

export interface addCreditCardWorldpayRequest {
    cardNumber: number,
    cardExpiryDate: object,
    cvc: string,
    identity: string
};

export interface creditCardstr {
    cardNumber: number,
    cardExpiryDate: object,
    cvc: string,
    owner: string 
}

export interface addCreditCardClientRequest {
    cardHolder: string
    id: string,
    isTemporary: boolean,
    paymentMethodType: string,
    paymentProvider: string
}