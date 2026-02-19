package com.synchrostore.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "tamil_products")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TamilProduct {
    
    @Id
    private String id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(name = "name_tamil", nullable = false)
    private String nameTamil;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "description_tamil", columnDefinition = "TEXT")
    private String descriptionTamil;
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
    
    @Column(nullable = false)
    private String category;
    
    @Column(name = "category_tamil", nullable = false)
    private String categoryTamil;
    
    private String image;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
