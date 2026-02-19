package com.synchrostore.controller;

import com.synchrostore.service.ServiceModeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Controller for service mode management and rollback functionality
 */
@RestController
@RequestMapping("/service-mode")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class ServiceModeController {
    
    private final ServiceModeService serviceModeService;
    
    /**
     * Get current service mode information
     */
    @GetMapping("/info")
    public ResponseEntity<Map<String, Object>> getServiceModeInfo() {
        return ResponseEntity.ok(serviceModeService.getServiceModeInfo());
    }
    
    /**
     * Switch service mode (if runtime switching is enabled)
     */
    @PostMapping("/switch")
    public ResponseEntity<Map<String, Object>> switchServiceMode(@RequestParam String mode) {
        Map<String, Object> result = serviceModeService.switchServiceMode(mode);
        return ResponseEntity.ok(result);
    }
    
    /**
     * Health check for both services
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        return ResponseEntity.ok(serviceModeService.healthCheck());
    }
    
    /**
     * Test service switching
     */
    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testServiceMode() {
        Map<String, Object> test = new HashMap<>();
        test.put("message", "Service mode test successful");
        test.put("currentMode", serviceModeService.getServiceModeInfo().get("currentMode"));
        test.put("timestamp", System.currentTimeMillis());
        return ResponseEntity.ok(test);
    }
}
