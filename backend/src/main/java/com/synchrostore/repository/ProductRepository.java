package com.synchrostore.repository;

import com.synchrostore.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, String> {
    
    List<Product> findByIsActive(Boolean isActive);
    
    Optional<Product> findByIdAndIsActive(String id, Boolean isActive);
    
    List<Product> findByCategoryAndIsActive(String category, Boolean isActive);
    
    @Query("SELECT p FROM Product p WHERE p.isActive = true ORDER BY p.name")
    List<Product> findActiveProductsOrderByName();
    
    @Query("SELECT DISTINCT p.category FROM Product p WHERE p.isActive = true")
    List<String> findActiveCategories();
}
