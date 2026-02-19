package com.synchrostore.repository;

import com.synchrostore.entity.TamilInventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TamilInventoryRepository extends JpaRepository<TamilInventory, String> {
    
    List<TamilInventory> findByVendorId(String vendorId);
    
    Optional<TamilInventory> findByProductIdAndVendorId(String productId, String vendorId);
    
    @Query("SELECT ti FROM TamilInventory ti WHERE ti.vendorId = :vendorId AND ti.quantity <= ti.lowStockThreshold")
    List<TamilInventory> findLowStockItems(String vendorId);
    
    @Query("SELECT ti FROM TamilInventory ti WHERE ti.productId = :productId AND ti.vendorId = :vendorId")
    Optional<TamilInventory> findByProductAndVendor(String productId, String vendorId);
}
