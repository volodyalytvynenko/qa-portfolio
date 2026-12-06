package exampleorders.actions

import exampleorders.common.TestConfigDEV
import exampleorders.common.TestConfigQA
import exampleorders.extensions.execHttpWithReponseLog
import io.gatling.javaapi.core.*
import io.gatling.javaapi.core.CoreDsl.*
import io.gatling.javaapi.http.HttpDsl.*


fun ScenarioBuilder.BuildFTDepositActionDEV() : ScenarioBuilder {
    return this
            .execHttpWithReponseLog(
                    http("Get wallets").get("${TestConfigDEV.WalletServiceBaseUrl}/api/v1/wallets?fiatCurrency=USDT")
                            .check(status().shouldBe(200))
                            .check(jsonPath("$[?(@.currency == 'USDT')].id").saveAs("WalletId")))
            .exec(
                    http("Get my credit cards").get("${TestConfigDEV.WalletServiceBaseUrl}/api/v1/MyCreditCards")
                            .check(status().shouldBe(200))
                            .check(jsonPath("$[?(@.last4 == '${TestConfigDEV.CreditCardLast4}')].id").saveAs("CreditCardId")))
            .exec(
                    http("Deposit wallet")
                            .post { session -> "${TestConfigDEV.WalletServiceBaseUrl}/api/v1/wallets/${session.getString("WalletId")}/deposit" }
                            .header("content-type", "application/json;charset=UTF-8")
                            .body(StringBody { session -> "{\"paymentMethodId\":\"${session.getString("CreditCardId")}\",\"amount\":99}"})
                            .check(status().shouldBe(200)))
}

fun ScenarioBuilder.BuildFTDepositActionQA() : ScenarioBuilder {
    return this
            .execHttpWithReponseLog(
                    http("Get wallets").get("${TestConfigQA.WalletServiceBaseUrl}/api/v1/wallets?fiatCurrency=USDW")
                            .check(status().shouldBe(200))
                            .check(jsonPath("$[?(@.currency == 'USDW')].id").saveAs("WalletId")))
            .exec(
                    http("Get my credit cards").get("${TestConfigQA.WalletServiceBaseUrl}/api/v1/MyCreditCards")
                            .check(status().shouldBe(200))
                            .check(jsonPath("$[?(@.last4 == '${TestConfigQA.CreditCardLast4}')].id").saveAs("CreditCardId")))
            .exec(
                    http("Deposit wallet")
                            .post { session -> "${TestConfigQA.WalletServiceBaseUrl}/api/v1/wallets/${session.getString("WalletId")}/deposit" }
                            .header("content-type", "application/json;charset=UTF-8")
                            .body(StringBody { session -> "{\"paymentMethodId\":\"${session.getString("CreditCardId")}\",\"amount\":99}"})
                            .check(status().shouldBe(200)))
}

