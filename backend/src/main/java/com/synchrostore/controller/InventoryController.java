package com.synchrostore.controller;

import com.synchrostore.dto.InventoryDTO;
import com.synchrostore.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/inventory")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class InventoryController {
    
    private final InventoryService inventoryService;
    
    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<List<InventoryDTO>> getInventoryByVendor(@PathVariable String vendorId) {
        return ResponseEntity.ok(inventoryService.getInventoryByVendor(vendorId));
    }
    
    @GetMapping("/product/{productId}/vendor/{vendorId}")
    public ResponseEntity<InventoryDTO> getInventoryByProduct(
            @PathVariable String productId,
            @PathVariable String vendorId) {
        return ResponseEntity.ok(inventoryService.getInventoryByProduct(productId, vendorId));
    }
    
    @PutMapping("/product/{productId}/vendor/{vendorId}")
    public ResponseEntity<InventoryDTO> updateInventory(
            @PathVariable String productId,
            @PathVariable String vendorId,
            @RequestParam Integer quantityChange) {
        InventoryDTO updatedInventory = inventoryService.updateInventory(productId, vendorId, quantityChange);
        return ResponseEntity.ok(updatedInventory);
    }
}
