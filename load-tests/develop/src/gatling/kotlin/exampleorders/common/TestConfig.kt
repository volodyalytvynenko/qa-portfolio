package exampleorders.common

import com.liftric.cognito.idp.IdentityProviderClient
import kotlin.random.Random

var TestConfigDEV = TestingConfigDEV
var TestConfigQA = TestingConfigQA

object TestingConfigQA {
    val Provider get() = IdentityProviderClient("us-east-1", "XXXXXXXXXXXXXXXXXXXXXXXXXX")
    val WalletServiceBaseUrl get() = "https://api.wallet.qa.example.test"
    val OrderServiceBaseUrl get() = "https://api.ordermanagement.qa.example.test"
    val CreditCardLast4 = "4242"
}

object TestingConfigDEV {
    val Provider get() = IdentityProviderClient("us-east-1", "XXXXXXXXXXXXXXXXXXXXXXXXXX")
    val WalletServiceBaseUrl get() = "https://api.wallet.dev.example.test"
    val OrderServiceBaseUrl get() = "https://api.ordermanagement.dev.example.test"
    val CreditCardLast4 = "4242"
}
