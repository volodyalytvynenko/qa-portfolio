import { walletUrlGetRequestAuthorized }        from "./requests";
import { walletType }                           from "./types";
import { colorPrint, currencyGLD }                           from "./env_vars";
    

export async function getGLDBalance(accessToken: string): Promise<number> {
     
    const getWalletId   = await walletUrlGetRequestAuthorized(accessToken, '/api/v1/wallets', {})
    .expect(200)

    const wallets           = getWalletId.body
    const currentGLDBalance = await (wallets.filter((wallet: walletType) => wallet.currency === currencyGLD))[0].balance

    await colorPrint('current GLD balance is', currentGLDBalance)
    return Number(currentGLDBalance);
}
