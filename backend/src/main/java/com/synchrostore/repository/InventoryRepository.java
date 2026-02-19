package com.synchrostore.repository;

import com.synchrostore.entity.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, String> {
    
    List<Inventory> findByVendorId(String vendorId);
    
    Optional<Inventory> findByProductIdAndVendorId(String productId, String vendorId);
    
    @Query("SELECT i FROM Inventory i WHERE i.vendorId = :vendorId AND i.quantity <= i.lowStockThreshold")
    List<Inventory> findLowStockItems(String vendorId);
    
    @Query("SELECT i FROM Inventory i WHERE i.productId = :productId AND i.vendorId = :vendorId")
    Optional<Inventory> findByProductAndVendor(String productId, String vendorId);
}
