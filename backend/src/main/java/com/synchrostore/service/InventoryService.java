package com.synchrostore.service;

import com.synchrostore.entity.Inventory;
import com.synchrostore.repository.InventoryRepository;
import com.synchrostore.dto.InventoryDTO;
import com.synchrostore.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class InventoryService {
    
    private final InventoryRepository inventoryRepository;
    
    public List<InventoryDTO> getInventoryByVendor(String vendorId) {
        return inventoryRepository.findByVendorId(vendorId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    public InventoryDTO getInventoryByProduct(String productId, String vendorId) {
        Inventory inventory = inventoryRepository.findByProductIdAndVendorId(productId, vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory not found for product: " + productId));
        return convertToDTO(inventory);
    }
    
    public InventoryDTO updateInventory(String productId, String vendorId, Integer quantityChange) {
        Inventory inventory = inventoryRepository.findByProductIdAndVendorId(productId, vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory not found for product: " + productId));
        
        int newQuantity = inventory.getQuantity() + quantityChange;
        if (newQuantity < 0) {
            throw new RuntimeException("Insufficient stock for product: " + productId);
        }
        
        inventory.setQuantity(newQuantity);
        Inventory updatedInventory = inventoryRepository.save(inventory);
        
        return convertToDTO(updatedInventory);
    }
    
    private InventoryDTO convertToDTO(Inventory inventory) {
        InventoryDTO dto = new InventoryDTO();
        dto.setId(inventory.getId());
        dto.setProductId(inventory.getProductId());
        dto.setQuantity(inventory.getQuantity());
        dto.setLowStockThreshold(inventory.getLowStockThreshold());
        dto.setVendorId(inventory.getVendorId());
        dto.setLastUpdated(inventory.getLastUpdated());
        return dto;
    }
}
