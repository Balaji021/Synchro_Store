package com.synchrostore.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Configuration for service mode switching
 * Allows switching between TypeScript and Spring Boot service modes
 */
@Component
@ConfigurationProperties(prefix = "service.mode")
public class ServiceModeConfig {
    
    /**
     * Current service mode: "typescript" or "springboot"
     * Default: "springboot" (since this is Spring Boot backend)
     */
    private String mode = "springboot";
    
    /**
     * Enable/disable fallback to TypeScript services
     * When true, Spring Boot will attempt to use TypeScript services as fallback
     */
    private boolean enableTypeScriptFallback = false;
    
    /**
     * TypeScript service endpoint URL
     * Used when fallback is enabled
     */
    private String typescriptServiceUrl = "http://localhost:3000/api";
    
    /**
     * Enable service switching at runtime
     * When true, service mode can be changed without restart
     */
    private boolean enableRuntimeSwitching = false;
    
    // Getters and Setters
    public String getMode() {
        return mode;
    }
    
    public void setMode(String mode) {
        this.mode = mode;
    }
    
    public boolean isEnableTypeScriptFallback() {
        return enableTypeScriptFallback;
    }
    
    public void setEnableTypeScriptFallback(boolean enableTypeScriptFallback) {
        this.enableTypeScriptFallback = enableTypeScriptFallback;
    }
    
    public String getTypescriptServiceUrl() {
        return typescriptServiceUrl;
    }
    
    public void setTypescriptServiceUrl(String typescriptServiceUrl) {
        this.typescriptServiceUrl = typescriptServiceUrl;
    }
    
    public boolean isEnableRuntimeSwitching() {
        return enableRuntimeSwitching;
    }
    
    public void setEnableRuntimeSwitching(boolean enableRuntimeSwitching) {
        this.enableRuntimeSwitching = enableRuntimeSwitching;
    }
    
    /**
     * Check if current mode is TypeScript
     */
    public boolean isTypeScriptMode() {
        return "typescript".equalsIgnoreCase(mode);
    }
    
    /**
     * Check if current mode is Spring Boot
     */
    public boolean isSpringBootMode() {
        return "springboot".equalsIgnoreCase(mode);
    }
    
    /**
     * Switch to TypeScript mode
     */
    public void switchToTypeScriptMode() {
        if (enableRuntimeSwitching) {
            this.mode = "typescript";
        } else {
            throw new IllegalStateException("Runtime switching is disabled. Please restart the application.");
        }
    }
    
    /**
     * Switch to Spring Boot mode
     */
    public void switchToSpringBootMode() {
        if (enableRuntimeSwitching) {
            this.mode = "springboot";
        } else {
            throw new IllegalStateException("Runtime switching is disabled. Please restart the application.");
        }
    }
}
