package com.pcarchu.platepay.config.es;

import java.time.Duration;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.elasticsearch.client.ClientConfiguration;
import org.springframework.data.elasticsearch.client.elc.ElasticsearchConfiguration;

@Configuration
public class EsClientConfig extends ElasticsearchConfiguration {

	@Override
	public ClientConfiguration clientConfiguration() {
		return ClientConfiguration.builder()
			.connectedTo("localhost:9200")       // 도커/로컬 주소
			// .withBasicAuth("elastic", "비번")  // 보안 켜졌다면
			// .withConnectTimeout(Duration.ofSeconds(3))
			// .withSocketTimeout(Duration.ofSeconds(5))
			.build();
	}
}
