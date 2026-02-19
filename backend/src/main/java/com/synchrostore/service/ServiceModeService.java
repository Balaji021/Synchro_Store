package com.synchrostore.service;

import com.synchrostore.config.ServiceModeConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

/**
 * Service for handling service mode switching and fallback logic
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ServiceModeService {
    
    private final ServiceModeConfig serviceModeConfig;
    private final RestTemplate restTemplate;
    
    /**
     * Get current service mode information
     */
    public Map<String, Object> getServiceModeInfo() {
        Map<String, Object> info = new HashMap<>();
        info.put("currentMode", serviceModeConfig.getMode());
        info.put("isTypeScriptMode", serviceModeConfig.isTypeScriptMode());
        info.put("isSpringBootMode", serviceModeConfig.isSpringBootMode());
        info.put("enableTypeScriptFallback", serviceModeConfig.isEnableTypeScriptFallback());
        info.put("enableRuntimeSwitching", serviceModeConfig.isEnableRuntimeSwitching());
        info.put("typescriptServiceUrl", serviceModeConfig.getTypescriptServiceUrl());
        return info;
    }
    
    /**
     * Switch service mode (if runtime switching is enabled)
     */
    public Map<String, Object> switchServiceMode(String newMode) {
        Map<String, Object> result = new HashMap<>();
        
        try {
            if ("typescript".equalsIgnoreCase(newMode)) {
                serviceModeConfig.switchToTypeScriptMode();
                result.put("success", true);
                result.put("message", "Switched to TypeScript mode");
                log.info("Service mode switched to TypeScript");
            } else if ("springboot".equalsIgnoreCase(newMode)) {
                serviceModeConfig.switchToSpringBootMode();
                result.put("success", true);
                result.put("message", "Switched to Spring Boot mode");
                log.info("Service mode switched to Spring Boot");
            } else {
                result.put("success", false);
                result.put("message", "Invalid service mode. Use 'typescript' or 'springboot'");
            }
        } catch (IllegalStateException e) {
            result.put("success", false);
            result.put("message", e.getMessage());
            log.error("Failed to switch service mode: {}", e.getMessage());
        }
        
        result.put("currentMode", serviceModeConfig.getMode());
        return result;
    }
    
    /**
     * Fallback to TypeScript service if Spring Boot service fails
     */
    public <T> T executeWithFallback(String operation, Class<T> responseType, Object... params) {
        if (!serviceModeConfig.isEnableTypeScriptFallback()) {
            throw new IllegalStateException("TypeScript fallback is disabled");
        }
        
        try {
            // Try Spring Boot service first
            return executeSpringBootOperation(operation, responseType, params);
        } catch (Exception e) {
            log.warn("Spring Boot operation failed, falling back to TypeScript: {}", e.getMessage());
            return executeTypeScriptOperation(operation, responseType, params);
        }
    }
    
    /**
     * Execute Spring Boot operation
     */
    private <T> T executeSpringBootOperation(String operation, Class<T> responseType, Object... params) {
        // This would be implemented based on specific operations
        // For now, throw exception to trigger fallback
        throw new RuntimeException("Spring Boot operation not implemented: " + operation);
    }
    
    /**
     * Execute TypeScript operation via REST API
     */
    private <T> T executeTypeScriptOperation(String operation, Class<T> responseType, Object... params) {
        String url = serviceModeConfig.getTypescriptServiceUrl() + "/" + operation;
        
        try {
            // Make REST call to TypeScript service
            return restTemplate.getForObject(url, responseType, params);
        } catch (Exception e) {
            log.error("TypeScript fallback operation failed: {}", e.getMessage());
            throw new RuntimeException("Both Spring Boot and TypeScript operations failed", e);
        }
    }
    
    /**
     * Health check for both services
     */
    public Map<String, Object> healthCheck() {
        Map<String, Object> health = new HashMap<>();
        
        // Check Spring Boot health
        try {
            health.put("springboot", Map.of(
                "status", "healthy",
                "mode", serviceModeConfig.isSpringBootMode() ? "active" : "inactive"
            ));
        } catch (Exception e) {
            health.put("springboot", Map.of(
                "status", "unhealthy",
                "error", e.getMessage()
            ));
        }
        
        // Check TypeScript service health (if fallback is enabled)
        if (serviceModeConfig.isEnableTypeScriptFallback()) {
            try {
                String url = serviceModeConfig.getTypescriptServiceUrl() + "/health";
                restTemplate.getForObject(url, String.class);
                health.put("typescript", Map.of(
                    "status", "healthy",
                    "mode", serviceModeConfig.isTypeScriptMode() ? "active" : "fallback"
                ));
            } catch (Exception e) {
                health.put("typescript", Map.of(
                    "status", "unhealthy",
                    "error", e.getMessage()
                ));
            }
        } else {
            health.put("typescript", Map.of(
                "status", "disabled",
                "message", "TypeScript fallback is disabled"
            ));
        }
        
        return health;
    }
}
