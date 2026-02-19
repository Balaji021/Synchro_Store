package com.synchrostore.repository;

import com.synchrostore.entity.TamilProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TamilProductRepository extends JpaRepository<TamilProduct, String> {
    
    List<TamilProduct> findByIsActive(Boolean isActive);
    
    Optional<TamilProduct> findByIdAndIsActive(String id, Boolean isActive);
    
    List<TamilProduct> findByCategoryTamilAndIsActive(String categoryTamil, Boolean isActive);
    
    @Query("SELECT tp FROM TamilProduct tp WHERE tp.isActive = true ORDER BY tp.nameTamil")
    List<TamilProduct> findActiveTamilProductsOrderByName();
    
    @Query("SELECT DISTINCT tp.categoryTamil FROM TamilProduct tp WHERE tp.isActive = true")
    List<String> findActiveTamilCategories();
}
