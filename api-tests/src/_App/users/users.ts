export interface responseAvatarType {
    id: string,
    url: string
}

interface responseMyDetailsTypeUserSettings {
    additionalProp1: boolean,
    additionalProp2: boolean,
    additionalProp3: boolean
}

export interface responseMyDetailsType {
    id: string,
    email: string,
    userStatus: string,
    avatarUrl: string,
    initials: string,
    systemColor: string,
    systemName: string,
    name: string,
    phone: string,
    citizenshipCountry: string,
    citizenshipCity: string,
    zipCode: string,
    address: string,
    dateOfBirth: string,
    isMaster: boolean,
    alterName: string,
    userSettings: responseMyDetailsTypeUserSettings,
    canExceedLimits: boolean,
    isPassedAgeOfMajority: boolean,
    userType: string,
    approvedDocumentIds: string[],
    kycOperationLimit: number  
}

export interface responseContactsType {
    id: string,
    email: string,
    userStatus: string,
    avatarUrl: string,
    initials: string,
    systemColor: string,
    systemName: string
}

export interface responseInfoDocsType {
    id: string,
    title: string,
    lastUpdateDate: string,
    url: string
}

export interface responseAnotherUsersDetailsType {
    id: string,
    email: string,
    userStatus: string,
    avatarUrl: string,
    initials: string,
    systemColor: string,
    systemName: string
}
