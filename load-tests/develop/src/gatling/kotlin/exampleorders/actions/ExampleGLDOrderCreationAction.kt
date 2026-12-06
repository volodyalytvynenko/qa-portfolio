 package exampleorders.actions

import exampleorders.common.TestConfigDEV
import exampleorders.common.TestConfigQA
import exampleorders.extensions.execHttpWithReponseLog
import io.gatling.javaapi.core.*
import io.gatling.javaapi.core.CoreDsl.*
import io.gatling.javaapi.http.HttpDsl.*


fun ScenarioBuilder.BuildGLDOrderCreateActionDEV() : ScenarioBuilder {
    return this
            .exec(
                    http("Get wallets").get("${TestConfigDEV.WalletServiceBaseUrl}/api/v1/wallets?fiatCurrency=USDT")
                            .check(status().shouldBe(200))
                            .check(jsonPath("$[?(@.currency == 'USDT')].id").saveAs("PaymentMethodId")))
            .exec(
                    http("Get metal price").get("${TestConfigDEV.OrderServiceBaseUrl}/api/v1/products/price?Currency=USDT&ProductName=GLD")
                            .check(status().shouldBe(200)))
            .exec(
                    http("Create buy order")
                            .post("${TestConfigDEV.OrderServiceBaseUrl}/api/v1/smartCoinOrders/Purchase")
                            .header("content-type", "application/json;charset=UTF-8")
                            .body(StringBody { session -> """{"paymentMethod":"deposit","paymentMethodId":"${session.getString("PaymentMethodId")}","smartCoin":"GLD", "quantity":"0.01","fiatCurrency":"USDT","forceConfirm":true}""" })
                            .check(status().shouldBe(202))
                            .check(jsonPath("$.id").saveAs("NewOrderId")))
}

fun ScenarioBuilder.BuildGLDOrderCreateActionQA() : ScenarioBuilder {
    return this
            .exec(
                    http("Get wallets").get("${TestConfigQA.WalletServiceBaseUrl}/api/v1/wallets?fiatCurrency=USDW")
                            .check(status().shouldBe(200))
                            .check(jsonPath("$[?(@.currency == 'USDW')].id").saveAs("PaymentMethodId")))
            .exec(
                    http("Get metal price").get("${TestConfigQA.OrderServiceBaseUrl}/api/v1/products/price?Currency=USDW&ProductName=GLDW")
                            .check(status().shouldBe(200)))
            .exec(
                    http("Create buy order")
                            .post("${TestConfigQA.OrderServiceBaseUrl}/api/v1/smartCoinOrders/Purchase")
                            .header("content-type", "application/json;charset=UTF-8")
                            .body(StringBody { session -> """{"paymentMethod":"deposit","paymentMethodId":"${session.getString("PaymentMethodId")}","smartCoin":"GLDW", "quantity":"0.01","fiatCurrency":"USDW","forceConfirm":true}""" })
                            .check(status().shouldBe(202))
                            .check(jsonPath("$.id").saveAs("NewOrderId")))
}

