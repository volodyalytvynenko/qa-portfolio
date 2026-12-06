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

import exampleorders.extensions.AddHttpProtocolQA
import exampleorders.extensions.SignInQA
import exampleorders.extensions.execHttpWithReponseLog
import io.gatling.javaapi.core.*
import io.gatling.javaapi.core.CoreDsl.*
import io.gatling.javaapi.http.HttpDsl.*
import exampleorders.actions.*;
import exampleorders.common.TestConfigQA
import java.time.Duration

class ExampleGLDOrderPurchaseSimulationQa : Simulation() {
    var feeder = csv("users.csv").circular()

    val scn =
            scenario("Buy/Sell order")
                    .feed(feeder)
                    .SignInQA { session -> Pair(session.getString("login"),session.getString("password"))}
                    .BuildFTDepositActionQA()
                    .BuildGLDOrderCreateActionQA()
                    .BuildGLDSellActionQA()
                    
    init {
        setUp(scn.injectOpen(constantUsersPerSec(500.0).during(1)).AddHttpProtocolQA())
    }
}
