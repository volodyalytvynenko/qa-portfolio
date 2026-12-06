package exampleorders

import com.liftric.cognito.idp.IdentityProviderClient


var TestConfig = TestConfigDev
object TestConfigQA {
    val Provider get() = IdentityProviderClient("us-east-1", "XXXXXXXXXXXXXXXXXXXXXXXXXX")
    val WalletServiceBaseUrl get() = "https://api.wallet.qa.example.test"
    val OrderServiceBaseUrl get() = "https://api.ordermanagement.qa.example.test"
}

object TestConfigDev {
    val Provider get() = IdentityProviderClient("us-east-1", "XXXXXXXXXXXXXXXXXXXXXXXXXX")
    val WalletServiceBaseUrl get() = "https://api.wallet.dev.example.test"
    val OrderServiceBaseUrl get() = "https://api.ordermanagement.dev.example.test"
}
