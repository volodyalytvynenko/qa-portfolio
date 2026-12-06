package exampleorders.extensions

import exampleorders.common.TestConfigDEV
import exampleorders.common.TestConfigQA
import io.gatling.javaapi.core.CoreDsl
import io.gatling.javaapi.core.ScenarioBuilder
import io.gatling.javaapi.core.Session
import io.gatling.javaapi.http.HttpRequestActionBuilder
import kotlinx.coroutines.runBlocking

object ExecExtensions {
    val TokenSessionKey: String = "ACCESS_TOKEN"
    val LogResponseBodyKey: String = "RESPONSE_DATA"
}

fun ScenarioBuilder.execHttpWithReponseLog(httpFunc: HttpRequestActionBuilder): ScenarioBuilder {
    return this.exec(
            httpFunc
                    .check(CoreDsl.bodyString().saveAs(ExecExtensions.LogResponseBodyKey)))
            .exec { session ->
                println(session.getString(ExecExtensions.LogResponseBodyKey))
                session
            }
}

fun ScenarioBuilder.SignInDEV(credentialsExtractor: (Session) -> Pair<String, String>): ScenarioBuilder {
    return this.exec { session ->
        var token: String? = "";
        val credentials = credentialsExtractor(session)
        println("Login: ${credentials.first}, Pass: ${credentials.second}")

        runBlocking {
            TestConfigDEV.Provider.signIn(credentials.first,credentials.second).fold(
                    onSuccess = {
                        token = it.AuthenticationResult?.AccessToken
                    },
                    onFailure = {
                        println("Sign in issue $it")
                    })
        }

        session.set(ExecExtensions.TokenSessionKey, token)
    }
}

fun ScenarioBuilder.SignInQA(credentialsExtractor: (Session) -> Pair<String, String>): ScenarioBuilder {
    return this.exec { session ->
        var token: String? = "";
        val credentials = credentialsExtractor(session)
        println("Login: ${credentials.first}, Pass: ${credentials.second}")

        runBlocking {
            TestConfigQA.Provider.signIn(credentials.first,credentials.second).fold(
                    onSuccess = {
                        token = it.AuthenticationResult?.AccessToken
                    },
                    onFailure = {
                        println("Sign in issue $it")
                    })
        }

        session.set(ExecExtensions.TokenSessionKey, token)
    }
}