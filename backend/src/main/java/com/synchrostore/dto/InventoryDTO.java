package com.synchrostore.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InventoryDTO {
    private String id;
    private String productId;
    private Integer quantity;
    private Integer lowStockThreshold;
    private String vendorId;
    private LocalDateTime lastUpdated;
}
