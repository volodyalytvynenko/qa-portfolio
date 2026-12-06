
export interface getCurrentGLDPriceResponse {
    product: string,
    currency: string,
    price: number,
    priceInSystemBaseCurrency: number,
    lastUpdatedDate: string,
    isSpot: boolean
}

export interface metalTokenTransactionRequest {
    fiatCurrency: string,
    paymentMethod: string,
    paymentMethodId: string,
    quantity: number,
    smartCoin: string,
    forceConfirm: boolean
}

export interface purchaseMetalTokenResponse {
    fiatCurrency: string,
    id: string,
    quantity: number,
    salePrice: number,
    smartCoin: string
    totalValue: number,
    transactionFee: number
}

export interface getOrderDetailsResponse {
    blockchainTransactionId: string,
    costOfPurchase: number,
    failureReason: string,
    fiatCurrency: string,
    id: string,
    orderDate: string,
    paymentMethod: string,
    quantity: number,
    salePrice: number,
    smartCoin: string,
    status: string,
    totalAmount: number,
    transactionFee: number,
    type: string
}

export interface selloutMetalTokenResponse {
    id: string
}
