# SynchroStore AI - Spring Boot Backend + React Frontend

## 🚀 Complete Migration to Spring Boot

This document explains how to run your SynchroStore AI project with a Spring Boot Java backend and React frontend.

---

## 📁 Project Structure

```
Synchro_store/
├── backend/                          # Spring Boot Java Backend
│   ├── pom.xml                      # Maven configuration
│   ├── src/main/java/com/synchrostore/
│   │   ├── SynchroStoreApplication.java
│   │   ├── entity/                   # JPA Entities
│   │   │   ├── Product.java
│   │   │   ├── TamilProduct.java
│   │   │   ├── Inventory.java
│   │   │   └── TamilInventory.java
│   │   ├── repository/               # Spring Data JPA Repositories
│   │   │   ├── ProductRepository.java
│   │   │   ├── TamilProductRepository.java
│   │   │   ├── InventoryRepository.java
│   │   │   └── TamilInventoryRepository.java
│   │   ├── service/                  # Business Logic
│   │   │   ├── ProductService.java
│   │   │   ├── TamilProductService.java
│   │   │   └── InventoryService.java
│   │   ├── controller/               # REST API Controllers
│   │   │   ├── ProductController.java
│   │   │   ├── TamilProductController.java
│   │   │   └── InventoryController.java
│   │   ├── dto/                      # Data Transfer Objects
│   │   │   ├── ProductDTO.java
│   │   │   ├── TamilProductDTO.java
│   │   │   └── InventoryDTO.java
│   │   ├── config/                   # Configuration
│   │   │   └── SecurityConfig.java
│   │   └── exception/                # Exception Handling
│   │       └── ResourceNotFoundException.java
│   └── src/main/resources/
│       └── application.properties    # Configuration
│
├── src/                              # React Frontend (unchanged)
│   ├── components/
│   ├── pages/
│   ├── services/
│   │   ├── springBootApi.ts          # NEW: Spring Boot API client
│   │   ├── tamilDatabaseSpringBoot.ts # NEW: Tamil DB service
│   │   └── databaseSpringBoot.ts     # NEW: Regular DB service
│   └── ...
│
├── tamil-database-setup.sql          # Database setup (unchanged)
└── README_SPRING_BOOT.md             # This file
```

---

## 🛠️ Setup Instructions

### 1. Database Setup (Supabase)

Your existing Supabase database remains **unchanged**. Run the SQL setup if you haven't already:

```bash
# Run this in your Supabase SQL editor
-- Copy contents from tamil-database-setup.sql
```

### 2. Spring Boot Backend Setup

#### Prerequisites:
- Java 17 or higher
- Maven 3.6 or higher

#### Configuration:

1. **Update Database Connection** in `backend/src/main/resources/application.properties`:

```properties
# Update these with your Supabase credentials
spring.datasource.url=jdbc:postgresql://your-project.supabase.co:5432/postgres
spring.datasource.username=postgres
spring.datasource.password=your-password
```

2. **Build and Run**:

```bash
cd backend

# Build the project
mvn clean package

# Run the application
java -jar target/synchrostore-backend-1.0.0.jar

# OR run using Maven
mvn spring-boot:run
```

The Spring Boot backend will start on `http://localhost:8080`

### 3. React Frontend Setup

Your React frontend needs minimal changes:

1. **Update Service Imports** in your components:

```typescript
// OLD import
import { getProducts, getInventory } from '@/services/database';

// NEW import
import { getProducts, getInventory } from '@/services/databaseSpringBoot';

// For Tamil products
import { getTamilProducts, getTamilInventory } from '@/services/tamilDatabaseSpringBoot';
```

2. **Start React Development Server**:

```bash
npm run dev
# or
yarn dev
```

React will start on `http://localhost:3000` (or `http://localhost:5173`)

---

## 🌐 API Endpoints

### Products
- `GET http://localhost:8080/api/products` - Get all active products
- `GET http://localhost:8080/api/products/{id}` - Get product by ID
- `GET http://localhost:8080/api/products/category/{category}` - Get products by category
- `GET http://localhost:8080/api/products/categories` - Get all categories

### Tamil Products
- `GET http://localhost:8080/api/tamil-products` - Get all active Tamil products
- `GET http://localhost:8080/api/tamil-products/{id}` - Get Tamil product by ID
- `GET http://localhost:8080/api/tamil-products/category/{categoryTamil}` - Get Tamil products by category
- `GET http://localhost:8080/api/tamil-products/categories` - Get all Tamil categories

### Inventory
- `GET http://localhost:8080/api/inventory/vendor/{vendorId}` - Get inventory by vendor
- `GET http://localhost:8080/api/inventory/product/{productId}/vendor/{vendorId}` - Get inventory by product
- `PUT http://localhost:8080/api/inventory/product/{productId}/vendor/{vendorId}?quantityChange=X` - Update inventory

---

## 🔄 Migration Guide

### For Existing Components

#### 1. Update TamilIconBilling Component

```typescript
// OLD
import { getTamilProducts, getTamilInventory } from '@/services/tamilDatabase';

// NEW
import { getTamilProducts, getTamilInventory } from '@/services/tamilDatabaseSpringBoot';
```

#### 2. Update Billing Page

```typescript
// OLD
import { getProducts, getInventory } from '@/services/database';

// NEW
import { getProducts, getInventory } from '@/services/databaseSpringBoot';
```

#### 3. Update Other Components

Any component that uses the old database service should be updated to use the new Spring Boot services.

---

## 🎯 Features Maintained

### ✅ What Works Exactly the Same:

1. **Tamil Billing System**
   - Tamil-only interface when Tamil language selected
   - All Tamil product names and categories
   - Separate Tamil database tables

2. **Multi-Language Support**
   - Language toggle functionality
   - Translation system
   - Language-specific rendering

3. **Real-time Updates**
   - Inventory management
   - Stock updates
   - Cart functionality

4. **Database Structure**
   - Same Supabase PostgreSQL database
   - Same table structures
   - Same data relationships

### 🔄 What's Different:

1. **Backend Technology**
   - **Before**: Node.js/TypeScript with Supabase client
   - **After**: Java Spring Boot with JPA/Hibernate

2. **API Communication**
   - **Before**: Direct Supabase calls
   - **After**: RESTful API calls to Spring Boot

3. **Performance**
   - **Better**: Java typically offers better performance for enterprise applications
   - **More Scalable**: Spring Boot is designed for enterprise-scale applications

---

## 🧪 Testing the Migration

### 1. Test Backend API

```bash
# Test products endpoint
curl http://localhost:8080/api/products

# Test Tamil products endpoint
curl http://localhost:8080/api/tamil-products

# Test inventory endpoint
curl http://localhost:8080/api/inventory/vendor/1
```

### 2. Test Frontend Integration

1. Start both backend (port 8080) and frontend (port 3000)
2. Navigate to the billing page
3. Test language switching
4. Test Tamil billing functionality
5. Test inventory updates

---

## 🐛 Troubleshooting

### Common Issues:

1. **CORS Errors**
   - Ensure CORS is properly configured in `SecurityConfig.java`
   - Check that frontend URL is in allowed origins

2. **Database Connection**
   - Verify Supabase credentials in `application.properties`
   - Ensure database tables exist

3. **Port Conflicts**
   - Spring Boot defaults to port 8080
   - React defaults to port 3000
   - Change if conflicting with other services

4. **Java Version**
   - Ensure Java 17+ is installed
   - Check with `java -version`

---

## 🚀 Production Deployment

### Docker Deployment

```dockerfile
# Dockerfile for Spring Boot
FROM openjdk:17-jdk-slim
WORKDIR /app
COPY target/synchrostore-backend-1.0.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### Environment Variables

```bash
# Production environment variables
SPRING_DATASOURCE_URL=jdbc:postgresql://prod-db:5432/postgres
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=secure-password
JWT_SECRET=production-jwt-secret
```

---

## 📊 Benefits of Spring Boot Migration

### 🎯 Performance:
- **Faster Response Times**: Java's JIT compiler
- **Better Memory Management**: JVM optimizations
- **Higher Concurrency**: Spring's threading model

### 🔒 Security:
- **Enterprise Security**: Spring Security
- **JWT Authentication**: Built-in support
- **CORS Protection**: Configurable security

### 📈 Scalability:
- **Enterprise Ready**: Designed for scale
- **Load Balancing**: Easy to scale horizontally
- **Microservices**: Can be split into services

### 🛠️ Maintenance:
- **Type Safety**: Strong typing with Java
- **IDE Support**: Better IDE integration
- **Testing**: Comprehensive testing support

---

## 🎉 Conclusion

Your SynchroStore AI application now runs on:
- **Backend**: Java Spring Boot (Enterprise-grade)
- **Frontend**: React (Modern UI)
- **Database**: Supabase PostgreSQL (Unchanged)

All existing features work exactly the same, but with better performance, security, and scalability!
