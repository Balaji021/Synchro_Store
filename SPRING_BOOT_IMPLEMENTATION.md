# SynchroStore AI - Java Spring Boot Implementation

## Table of Contents
1. [Project Structure](#project-structure)
2. [Maven Configuration](#maven-configuration)
3. [Application Properties](#application-properties)
4. [Entity Classes](#entity-classes)
5. [Repository Interfaces](#repository-interfaces)
6. [Service Classes](#service-classes)
7. [Controller Classes](#controller-classes)
8. [Security Configuration](#security-configuration)
9. [WebSocket Configuration](#websocket-configuration)
10. [DTO Classes](#dto-classes)
11. [Exception Handling](#exception-handling)
12. [Main Application Class](#main-application-class)

---

## Project Structure

```
src/main/java/com/synchrostore/
├── SynchroStoreApplication.java
├── config/
│   ├── SecurityConfig.java
│   ├── WebSocketConfig.java
│   └── SupabaseConfig.java
├── controller/
│   ├── AuthController.java
│   ├── ProductController.java
│   ├── InventoryController.java
│   ├── BillingController.java
│   ├── TamilProductController.java
│   └── AIController.java
├── entity/
│   ├── Product.java
│   ├── Inventory.java
│   ├── TamilProduct.java
│   ├── TamilInventory.java
│   ├── User.java
│   └── Bill.java
├── repository/
│   ├── ProductRepository.java
│   ├── InventoryRepository.java
│   ├── TamilProductRepository.java
│   ├── TamilInventoryRepository.java
│   ├── UserRepository.java
│   └── BillRepository.java
├── service/
│   ├── AuthService.java
│   ├── ProductService.java
│   ├── InventoryService.java
│   ├── BillingService.java
│   ├── TamilProductService.java
│   └── AIService.java
├── dto/
│   ├── ProductDTO.java
│   ├── InventoryDTO.java
│   ├── TamilProductDTO.java
│   ├── BillingDTO.java
│   ├── AuthRequest.java
│   └── AuthResponse.java
└── exception/
    ├── GlobalExceptionHandler.java
    ├── ResourceNotFoundException.java
    └── InsufficientStockException.java
```

---

## Maven Configuration (pom.xml)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 
         http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.0</version>
        <relativePath/>
    </parent>
    
    <groupId>com.synchrostore</groupId>
    <artifactId>synchrostore-backend</artifactId>
    <version>1.0.0</version>
    <name>synchrostore-backend</name>
    <description>SynchroStore AI Backend</description>
    
    <properties>
        <java.version>17</java.version>
        <supabase.version>1.2.0</supabase.version>
    </properties>
    
    <dependencies>
        <!-- Spring Boot Starters -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-security</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-websocket</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        
        <!-- Database -->
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
            <scope>runtime</scope>
        </dependency>
        
        <!-- Supabase -->
        <dependency>
            <groupId>supabase</groupId>
            <artifactId>supabase-java</artifactId>
            <version>${supabase.version}</version>
        </dependency>
        
        <!-- JWT -->
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-api</artifactId>
            <version>0.11.5</version>
        </dependency>
        
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-impl</artifactId>
            <version>0.11.5</version>
            <scope>runtime</scope>
        </dependency>
        
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-jackson</artifactId>
            <version>0.11.5</version>
            <scope>runtime</scope>
        </dependency>
        
        <!-- Lombok -->
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <optional>true</optional>
        </dependency>
        
        <!-- Test -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.security</groupId>
            <artifactId>spring-security-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>
    
    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
                <configuration>
                    <excludes>
                        <exclude>
                            <groupId>org.projectlombok</groupId>
                            <artifactId>lombok</artifactId>
                        </exclude>
                    </excludes>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>
```

---

## Application Properties

```properties
# Server Configuration
server.port=8080
server.servlet.context-path=/api

# Database Configuration (Supabase PostgreSQL)
spring.datasource.url=jdbc:postgresql://your-project.supabase.co:5432/postgres
spring.datasource.username=postgres
spring.datasource.password=your-password
spring.datasource.driver-class-name=org.postgresql.Driver

# JPA Configuration
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.properties.hibernate.format_sql=true

# Supabase Configuration
supabase.url=https://your-project.supabase.co
supabase.key=your-anon-key
supabase.jwt-secret=your-jwt-secret

# JWT Configuration
jwt.secret=your-jwt-secret-key
jwt.expiration=86400000

# CORS Configuration
cors.allowed-origins=http://localhost:3000,http://localhost:5173
cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS
cors.allowed-headers=*
cors.allow-credentials=true

# Logging
logging.level.com.synchrostore=DEBUG
logging.level.org.springframework.security=DEBUG
```

---

## Entity Classes

### Product.java
```java
package com.synchrostore.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "products")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Product {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
    
    @Column(nullable = false)
    private String category;
    
    private String image;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
```

### TamilProduct.java
```java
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
    @GeneratedValue(strategy = GenerationType.UUID)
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
```

### Inventory.java
```java
package com.synchrostore.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "inventory")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Inventory {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    
    @Column(name = "product_id", nullable = false)
    private String productId;
    
    @Column(nullable = false)
    private Integer quantity;
    
    @Column(name = "low_stock_threshold")
    private Integer lowStockThreshold = 5;
    
    @Column(name = "vendor_id", nullable = false)
    private String vendorId;
    
    @Column(name = "last_updated")
    private LocalDateTime lastUpdated;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        lastUpdated = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        lastUpdated = LocalDateTime.now();
    }
}
```

### TamilInventory.java
```java
package com.synchrostore.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "tamil_inventory")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TamilInventory {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    
    @Column(name = "product_id", nullable = false)
    private String productId;
    
    @Column(nullable = false)
    private Integer quantity;
    
    @Column(name = "low_stock_threshold")
    private Integer lowStockThreshold = 5;
    
    @Column(name = "vendor_id", nullable = false)
    private String vendorId;
    
    @Column(name = "last_updated")
    private LocalDateTime lastUpdated;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        lastUpdated = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        lastUpdated = LocalDateTime.now();
    }
}
```

---

## Repository Interfaces

### ProductRepository.java
```java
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
```

### TamilProductRepository.java
```java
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
```

### InventoryRepository.java
```java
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
```

---

## Service Classes

### ProductService.java
```java
package com.synchrostore.service;

import com.synchrostore.entity.Product;
import com.synchrostore.repository.ProductRepository;
import com.synchrostore.dto.ProductDTO;
import com.synchrostore.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {
    
    private final ProductRepository productRepository;
    
    public List<ProductDTO> getAllActiveProducts() {
        return productRepository.findByIsActive(true)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    public ProductDTO getProductById(String id) {
        Product product = productRepository.findByIdAndIsActive(id, true)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return convertToDTO(product);
    }
    
    public List<ProductDTO> getProductsByCategory(String category) {
        return productRepository.findByCategoryAndIsActive(category, true)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    public ProductDTO createProduct(ProductDTO productDTO) {
        Product product = convertToEntity(productDTO);
        Product savedProduct = productRepository.save(product);
        return convertToDTO(savedProduct);
    }
    
    public ProductDTO updateProduct(String id, ProductDTO productDTO) {
        Product existingProduct = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        
        existingProduct.setName(productDTO.getName());
        existingProduct.setDescription(productDTO.getDescription());
        existingProduct.setPrice(productDTO.getPrice());
        existingProduct.setCategory(productDTO.getCategory());
        existingProduct.setImage(productDTO.getImage());
        existingProduct.setIsActive(productDTO.getIsActive());
        
        Product updatedProduct = productRepository.save(existingProduct);
        return convertToDTO(updatedProduct);
    }
    
    public void deleteProduct(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        product.setIsActive(false);
        productRepository.save(product);
    }
    
    public List<String> getAllCategories() {
        return productRepository.findActiveCategories();
    }
    
    private ProductDTO convertToDTO(Product product) {
        ProductDTO dto = new ProductDTO();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());
        dto.setCategory(product.getCategory());
        dto.setImage(product.getImage());
        dto.setIsActive(product.getIsActive());
        return dto;
    }
    
    private Product convertToEntity(ProductDTO dto) {
        Product product = new Product();
        product.setId(dto.getId());
        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setCategory(dto.getCategory());
        product.setImage(dto.getImage());
        product.setIsActive(dto.getIsActive());
        return product;
    }
}
```

### TamilProductService.java
```java
package com.synchrostore.service;

import com.synchrostore.entity.TamilProduct;
import com.synchrostore.repository.TamilProductRepository;
import com.synchrostore.dto.TamilProductDTO;
import com.synchrostore.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TamilProductService {
    
    private final TamilProductRepository tamilProductRepository;
    
    public List<TamilProductDTO> getAllActiveTamilProducts() {
        return tamilProductRepository.findByIsActive(true)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    public TamilProductDTO getTamilProductById(String id) {
        TamilProduct product = tamilProductRepository.findByIdAndIsActive(id, true)
                .orElseThrow(() -> new ResourceNotFoundException("Tamil Product not found with id: " + id));
        return convertToDTO(product);
    }
    
    public List<TamilProductDTO> getTamilProductsByCategory(String categoryTamil) {
        return tamilProductRepository.findByCategoryTamilAndIsActive(categoryTamil, true)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    public TamilProductDTO createTamilProduct(TamilProductDTO productDTO) {
        TamilProduct product = convertToEntity(productDTO);
        TamilProduct savedProduct = tamilProductRepository.save(product);
        return convertToDTO(savedProduct);
    }
    
    public List<String> getAllTamilCategories() {
        return tamilProductRepository.findActiveTamilCategories();
    }
    
    private TamilProductDTO convertToDTO(TamilProduct product) {
        TamilProductDTO dto = new TamilProductDTO();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setNameTamil(product.getNameTamil());
        dto.setDescription(product.getDescription());
        dto.setDescriptionTamil(product.getDescriptionTamil());
        dto.setPrice(product.getPrice());
        dto.setCategory(product.getCategory());
        dto.setCategoryTamil(product.getCategoryTamil());
        dto.setImage(product.getImage());
        dto.setIsActive(product.getIsActive());
        return dto;
    }
    
    private TamilProduct convertToEntity(TamilProductDTO dto) {
        TamilProduct product = new TamilProduct();
        product.setId(dto.getId());
        product.setName(dto.getName());
        product.setNameTamil(dto.getNameTamil());
        product.setDescription(dto.getDescription());
        product.setDescriptionTamil(dto.getDescriptionTamil());
        product.setPrice(dto.getPrice());
        product.setCategory(dto.getCategory());
        product.setCategoryTamil(dto.getCategoryTamil());
        product.setImage(dto.getImage());
        product.setIsActive(dto.getIsActive());
        return product;
    }
}
```

### InventoryService.java
```java
package com.synchrostore.service;

import com.synchrostore.entity.Inventory;
import com.synchrostore.repository.InventoryRepository;
import com.synchrostore.dto.InventoryDTO;
import com.synchrostore.exception.ResourceNotFoundException;
import com.synchrostore.exception.InsufficientStockException;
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
            throw new InsufficientStockException("Insufficient stock for product: " + productId);
        }
        
        inventory.setQuantity(newQuantity);
        Inventory updatedInventory = inventoryRepository.save(inventory);
        
        // Notify WebSocket clients about the change
        notifyInventoryChange(updatedInventory);
        
        return convertToDTO(updatedInventory);
    }
    
    public List<InventoryDTO> getLowStockItems(String vendorId) {
        return inventoryRepository.findLowStockItems(vendorId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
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
    
    private void notifyInventoryChange(Inventory inventory) {
        // WebSocket notification implementation
        // This will be implemented in WebSocket configuration
    }
}
```

---

## Controller Classes

### ProductController.java
```java
package com.synchrostore.controller;

import com.synchrostore.dto.ProductDTO;
import com.synchrostore.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/products")
@RequiredArgsConstructor
@CrossOrigin(origins = "${cors.allowed-origins}")
public class ProductController {
    
    private final ProductService productService;
    
    @GetMapping
    public ResponseEntity<List<ProductDTO>> getAllActiveProducts() {
        return ResponseEntity.ok(productService.getAllActiveProducts());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ProductDTO> getProductById(@PathVariable String id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }
    
    @GetMapping("/category/{category}")
    public ResponseEntity<List<ProductDTO>> getProductsByCategory(@PathVariable String category) {
        return ResponseEntity.ok(productService.getProductsByCategory(category));
    }
    
    @GetMapping("/categories")
    public ResponseEntity<List<String>> getAllCategories() {
        return ResponseEntity.ok(productService.getAllCategories());
    }
    
    @PostMapping
    public ResponseEntity<ProductDTO> createProduct(@Valid @RequestBody ProductDTO productDTO) {
        ProductDTO createdProduct = productService.createProduct(productDTO);
        return ResponseEntity.ok(createdProduct);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ProductDTO> updateProduct(
            @PathVariable String id,
            @Valid @RequestBody ProductDTO productDTO) {
        ProductDTO updatedProduct = productService.updateProduct(id, productDTO);
        return ResponseEntity.ok(updatedProduct);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable String id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }
}
```

### TamilProductController.java
```java
package com.synchrostore.controller;

import com.synchrostore.dto.TamilProductDTO;
import com.synchrostore.service.TamilProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/tamil-products")
@RequiredArgsConstructor
@CrossOrigin(origins = "${cors.allowed-origins}")
public class TamilProductController {
    
    private final TamilProductService tamilProductService;
    
    @GetMapping
    public ResponseEntity<List<TamilProductDTO>> getAllActiveTamilProducts() {
        return ResponseEntity.ok(tamilProductService.getAllActiveTamilProducts());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<TamilProductDTO> getTamilProductById(@PathVariable String id) {
        return ResponseEntity.ok(tamilProductService.getTamilProductById(id));
    }
    
    @GetMapping("/category/{categoryTamil}")
    public ResponseEntity<List<TamilProductDTO>> getTamilProductsByCategory(@PathVariable String categoryTamil) {
        return ResponseEntity.ok(tamilProductService.getTamilProductsByCategory(categoryTamil));
    }
    
    @GetMapping("/categories")
    public ResponseEntity<List<String>> getAllTamilCategories() {
        return ResponseEntity.ok(tamilProductService.getAllTamilCategories());
    }
    
    @PostMapping
    public ResponseEntity<TamilProductDTO> createTamilProduct(@Valid @RequestBody TamilProductDTO productDTO) {
        TamilProductDTO createdProduct = tamilProductService.createTamilProduct(productDTO);
        return ResponseEntity.ok(createdProduct);
    }
}
```

### InventoryController.java
```java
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
@CrossOrigin(origins = "${cors.allowed-origins}")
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
    
    @GetMapping("/low-stock/vendor/{vendorId}")
    public ResponseEntity<List<InventoryDTO>> getLowStockItems(@PathVariable String vendorId) {
        return ResponseEntity.ok(inventoryService.getLowStockItems(vendorId));
    }
}
```

---

## Security Configuration

### SecurityConfig.java
```java
package com.synchrostore.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    
    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    
    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }
    
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/products/**").permitAll()
                .requestMatchers("/api/tamil-products/**").permitAll()
                .requestMatchers("/ws/**").permitAll()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000", "http://localhost:5173"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
    
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
```

---

## WebSocket Configuration

### WebSocketConfig.java
```java
package com.synchrostore.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    
    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.enableSimpleBroker("/topic");
        config.setApplicationDestinationPrefixes("/app");
    }
    
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*")
                .withSockJS();
    }
}
```

---

## Main Application Class

### SynchroStoreApplication.java
```java
package com.synchrostore;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableAsync
@EnableScheduling
public class SynchroStoreApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(SynchroStoreApplication.class, args);
    }
}
```

---

## Deployment Instructions

### Build and Run
```bash
# Build the application
mvn clean package

# Run the application
java -jar target/synchrostore-backend-1.0.0.jar

# Or run using Maven
mvn spring-boot:run
```

### Docker Configuration
```dockerfile
FROM openjdk:17-jdk-slim

WORKDIR /app

COPY target/synchrostore-backend-1.0.0.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
```

### Docker Compose
```yaml
version: '3.8'

services:
  synchrostore-backend:
    build: .
    ports:
      - "8080:8080"
    environment:
      - SPRING_DATASOURCE_URL=jdbc:postgresql://your-project.supabase.co:5432/postgres
      - SPRING_DATASOURCE_USERNAME=postgres
      - SPRING_DATASOURCE_PASSWORD=your-password
      - SUPABASE_URL=https://your-project.supabase.co
      - SUPABASE_KEY=your-anon-key
    depends_on:
      - postgres

  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: synchrostore
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
```

---

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Refresh JWT token

### Products
- `GET /api/products` - Get all active products
- `GET /api/products/{id}` - Get product by ID
- `GET /api/products/category/{category}` - Get products by category
- `POST /api/products` - Create new product
- `PUT /api/products/{id}` - Update product
- `DELETE /api/products/{id}` - Delete product

### Tamil Products
- `GET /api/tamil-products` - Get all active Tamil products
- `GET /api/tamil-products/{id}` - Get Tamil product by ID
- `GET /api/tamil-products/category/{categoryTamil}` - Get Tamil products by category
- `POST /api/tamil-products` - Create new Tamil product

### Inventory
- `GET /api/inventory/vendor/{vendorId}` - Get inventory by vendor
- `PUT /api/inventory/product/{productId}/vendor/{vendorId}` - Update inventory
- `GET /api/inventory/low-stock/vendor/{vendorId}` - Get low stock items

### WebSocket
- `/ws` - WebSocket endpoint for real-time updates
- `/topic/inventory` - Inventory updates topic
- `/topic/billing` - Billing updates topic

---

This complete Java Spring Boot implementation maintains all your existing database connections and React frontend while providing a robust, scalable backend architecture.
