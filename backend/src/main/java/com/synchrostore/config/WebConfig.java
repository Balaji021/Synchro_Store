package com.synchrostore.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

/**
 * Configuration for REST template and other web-related beans
 */
@Configuration
public class WebConfig {
    
    /**
     * RestTemplate bean for making HTTP requests
     * Used by ServiceModeService for TypeScript fallback functionality
     */
    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}
