/*
 * Copyright 2011-2022 GatlingCorp (https://gatling.io)
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *  http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

package exampleorders

import exampleorders.extensions.ExecExtensions
import exampleorders.extensions.SignIn
import exampleorders.extensions.execHttpWithReponseLog
import io.gatling.javaapi.core.*
import io.gatling.javaapi.core.CoreDsl.*
import io.gatling.javaapi.http.HttpDsl.*


class ExampleOrderPurchaseSimulation : Simulation() {
    var feeder = csv("users.csv").circular()

    val scn =
            scenario("Purchase order")
                    .feed(feeder)
                    .SignIn { session -> Pair(session.getString("login"),session.getString("password"))}
                    .execHttpWithReponseLog(
                            http("Get wallets").get("${TestConfig.WalletServiceBaseUrl}/api/v1/wallets")
                                    .check(status().shouldBe(200))
                                    .check(jsonPath("$[?(@.currency == 'USDT')].id").saveAs("PaymentMethodId")))
                    .exec(
                            http("Get metal availability").get("${TestConfig.OrderServiceBaseUrl}/api/v1/PreciousMetal/availability")
                                    .check(status().shouldBe(200)))
                    .exec(
                            http("Get metal price").get("${TestConfig.OrderServiceBaseUrl}/api/v1/PreciousMetalSpotPrices?Currency=AUDT&PreciousMetal=Gold")
                                    .check(status().shouldBe(200)))
                    .exec(
                        http("Create order")
                                .post("${TestConfig.OrderServiceBaseUrl}/api/v1/orders")
                                .header("content-type", "application/json;charset=UTF-8")
                                .body(StringBody { session -> """{"paymentMethod":"deposit","paymentMethodId":"${session.getString("PaymentMethodId")}","gdc":"1","currency":"USDT"}""" })
                                .check(status().shouldBe(202))
                                .check(jsonPath("$.id").saveAs("NewOrderId")))
                    .exec(pause(2))
                    .exec(
                            http("Confirm order")
                                    .put { session -> "${TestConfig.OrderServiceBaseUrl}/api/v1/orders/" + session.getString("NewOrderId") + "/confirm" }
                                    .check(status().shouldBe(200)))
                    .exec(pause(5))
                    .execHttpWithReponseLog(
                            http("Get status")
                                    .get { session -> "${TestConfig.OrderServiceBaseUrl}/api/v1/orders/status/" + session.getString("NewOrderId") }
                                    .check(status().shouldBe(200))
                                    .check(jsonPath("$.status").shouldBe("Executed")))


    init {
        setUp(scn.injectOpen(atOnceUsers(1)).protocols(buildHttp()))
    }

    fun buildHttp(): io.gatling.javaapi.http.HttpProtocolBuilder {
        return http
                .baseUrl(TestConfig.WalletServiceBaseUrl)
                .acceptHeader("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")
                .doNotTrackHeader("1")
                .acceptLanguageHeader("en-US,en;q=0.5")
                .acceptEncodingHeader("gzip, deflate")
                .userAgentHeader("Mozilla/5.0 (Macintosh; Intel Mac OS X 10.8; rv:16.0) Gecko/20100101 Firefox/16.0")
                .header("authorization") { session -> "Bearer ${session.getString(ExecExtensions.TokenSessionKey)}" }
    }
}