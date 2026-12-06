 package exampleorders.actions

import exampleorders.common.TestConfigDEV
import exampleorders.common.TestConfigQA
import exampleorders.extensions.execHttpWithReponseLog
import io.gatling.javaapi.core.*
import io.gatling.javaapi.core.CoreDsl.*
import io.gatling.javaapi.http.HttpDsl.*


fun ScenarioBuilder.BuildGLDSellActionDEV() : ScenarioBuilder {
    return this
            .exec(
                    http("Get wallets").get("${TestConfigDEV.WalletServiceBaseUrl}/api/v1/wallets?fiatCurrency=USDT")
                            .check(status().shouldBe(200))
                            .check(jsonPath("$[?(@.currency == 'USDT')].id").saveAs("PaymentMethodId")))
            .exec(
                    http("Create sell order")
                            .post("${TestConfigDEV.OrderServiceBaseUrl}/api/v1/smartCoinOrders/sale")
                            .header("content-type", "application/json;charset=UTF-8")
                            .body(StringBody { session -> """{"paymentMethod":"Deposit","paymentMethodId":"${session.getString("PaymentMethodId")}","smartCoin":"GLD", "quantity":"0.01","fiatCurrency":"USDT"}""" })
                            .check(status().shouldBe(202))
                            .check(jsonPath("$.id").saveAs("NewOrderId")))
}

fun ScenarioBuilder.BuildGLDSellActionQA() : ScenarioBuilder {
    return this
            .exec(
                    http("Get wallets").get("${TestConfigQA.WalletServiceBaseUrl}/api/v1/wallets?fiatCurrency=USDW")
                            .check(status().shouldBe(200))
                            .check(jsonPath("$[?(@.currency == 'USDW')].id").saveAs("PaymentMethodId")))
            .exec(
                    http("Create sell order")
                            .post("${TestConfigQA.OrderServiceBaseUrl}/api/v1/smartCoinOrders/sale")
                            .header("content-type", "application/json;charset=UTF-8")
                            .body(StringBody { session -> """{"paymentMethod":"Deposit","paymentMethodId":"${session.getString("PaymentMethodId")}","smartCoin":"GLDW", "quantity":"0.01","fiatCurrency":"USDW"}""" })
                            .check(status().shouldBe(202))
                            .check(jsonPath("$.id").saveAs("NewOrderId")))
}