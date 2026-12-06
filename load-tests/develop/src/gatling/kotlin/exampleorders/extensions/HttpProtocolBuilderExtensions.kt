package exampleorders.extensions

import exampleorders.common.TestConfigDEV
import exampleorders.common.TestConfigQA
import io.gatling.javaapi.core.PopulationBuilder
import io.gatling.javaapi.core.ProtocolBuilder
import io.gatling.javaapi.http.HttpDsl
import java.util.*

fun PopulationBuilder.AddHttpProtocolDEV(): PopulationBuilder {
    return protocols(Arrays.asList(buildHttpDEV() as ProtocolBuilder));
}

fun PopulationBuilder.AddHttpProtocolQA(): PopulationBuilder {
    return protocols(Arrays.asList(buildHttpQA() as ProtocolBuilder));
}


fun buildHttpDEV(): io.gatling.javaapi.http.HttpProtocolBuilder {
    return HttpDsl.http
            .baseUrl(TestConfigDEV.WalletServiceBaseUrl)
            .acceptHeader("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")
            .doNotTrackHeader("1")
            .acceptLanguageHeader("en-US,en;q=0.5")
            .acceptEncodingHeader("gzip, deflate")
            .userAgentHeader("Mozilla/5.0 (Macintosh; Intel Mac OS X 10.8; rv:16.0) Gecko/20100101 Firefox/16.0")
            .header("authorization") { session -> "Bearer ${session.getString(ExecExtensions.TokenSessionKey)}" }
}

fun buildHttpQA(): io.gatling.javaapi.http.HttpProtocolBuilder {
    return HttpDsl.http
            .baseUrl(TestConfigQA.WalletServiceBaseUrl)
            .acceptHeader("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")
            .doNotTrackHeader("1")
            .acceptLanguageHeader("en-US,en;q=0.5")
            .acceptEncodingHeader("gzip, deflate")
            .userAgentHeader("Mozilla/5.0 (Macintosh; Intel Mac OS X 10.8; rv:16.0) Gecko/20100101 Firefox/16.0")
            .header("authorization") { session -> "Bearer ${session.getString(ExecExtensions.TokenSessionKey)}" }
}