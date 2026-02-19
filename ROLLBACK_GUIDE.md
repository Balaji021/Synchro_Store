# SynchroStore AI - Rollback System Guide

## 🔄 Complete Rollback System for TypeScript ↔ Spring Boot

This guide explains how to use the comprehensive rollback system that allows you to switch between TypeScript (direct database) and Spring Boot (Java backend) service modes at runtime.

---

## 🎯 What is the Rollback System?

The rollback system provides:
- **Service Mode Switching**: Toggle between TypeScript and Spring Boot backends
- **Runtime Switching**: Change modes without application restart
- **Fallback Support**: Automatic fallback if one service fails
- **Health Monitoring**: Check status of both services
- **Configuration Management**: Centralized service mode configuration

---

## 📁 System Components

### Frontend (TypeScript/React)
```
src/
├── services/
│   ├── serviceSelector.ts          # Main service selector
│   ├── database.ts                 # TypeScript services
│   ├── databaseSpringBoot.ts       # Spring Boot services
│   ├── tamilDatabase.ts            # Tamil TypeScript services
│   └── tamilDatabaseSpringBoot.ts  # Tamil Spring Boot services
├── components/admin/
│   └── ServiceModeToggle.tsx       # UI for switching modes
```

### Backend (Spring Boot/Java)
```
backend/src/main/java/com/synchrostore/
├── config/
│   └── ServiceModeConfig.java      # Configuration class
├── service/
│   └── ServiceModeService.java      # Service mode logic
├── controller/
│   └── ServiceModeController.java   # REST API endpoints
└── resources/
    └── application-service-mode.properties  # Configuration
```

---

## 🚀 Quick Start

### 1. Using the Service Selector

In your React components, import the service selector:

```typescript
import { productService, tamilProductService } from '@/services/serviceSelector';

// The selector automatically uses the current service mode
const products = await productService.getProducts();
const tamilProducts = await tamilProductService.getTamilProducts();
```

### 2. Switching Service Modes

#### Programmatically:
```typescript
import { switchToTypeScript, switchToSpringBoot } from '@/services/serviceSelector';

// Switch to TypeScript mode
switchToTypeScript();

// Switch to Spring Boot mode
switchToSpringBoot();
```

#### Using the UI Component:
```tsx
import { ServiceModeToggle } from '@/components/admin/ServiceModeToggle';

function AdminPanel() {
  return (
    <div>
      <ServiceModeToggle />
      {/* Other admin components */}
    </div>
  );
}
```

#### Via Environment Variable:
```bash
# .env file
VITE_SERVICE_MODE=typescript

# Or
VITE_SERVICE_MODE=springboot
```

---

## 🎛️ Service Mode Configuration

### Environment Variables

#### Frontend (.env)
```bash
# Service mode: 'typescript' or 'springboot'
VITE_SERVICE_MODE=springboot

# TypeScript service URL (for fallback)
VITE_TYPESCRIPT_SERVICE_URL=http://localhost:3000/api

# Spring Boot service URL
VITE_SPRING_BOOT_SERVICE_URL=http://localhost:8080/api
```

#### Backend (application.properties)
```properties
# Current service mode
service.mode.mode=springboot

# Enable TypeScript fallback
service.mode.enable-typeScript-fallback=false

# TypeScript service URL
service.mode.typescript-service-url=http://localhost:3000/api

# Enable runtime switching
service.mode.enable-runtime-switching=true
```

---

## 🔄 How It Works

### 1. Service Detection
The system checks for service mode in this order:
1. Environment variable (`VITE_SERVICE_MODE`)
2. LocalStorage (`serviceMode`)
3. Default (`typescript`)

### 2. Service Selection
Based on the current mode, the service selector automatically routes calls to the appropriate service:

```typescript
// In serviceSelector.ts
export const productService = {
  getProducts: currentMode === 'typescript' ? tsGetProducts : sbGetProducts,
  // ... other methods
};
```

### 3. Runtime Switching
When switching modes:
1. Update localStorage
2. Reload the application
3. New mode takes effect

### 4. Fallback Mechanism
If Spring Boot service fails and fallback is enabled:
1. Try Spring Boot service
2. On failure, fallback to TypeScript service
3. Log the fallback for debugging

---

## 🛠️ Implementation Guide

### Step 1: Update Component Imports

Replace direct service imports with the service selector:

```typescript
// OLD
import { getProducts } from '@/services/database';

// NEW
import { productService } from '@/services/serviceSelector';
// Then use: productService.getProducts()
```

### Step 2: Add Service Mode Toggle UI

Add the ServiceModeToggle component to your admin panel:

```tsx
import { ServiceModeToggle } from '@/components/admin/ServiceModeToggle';

function AdminDashboard() {
  return (
    <div className="space-y-6">
      <ServiceModeToggle />
      {/* Other admin components */}
    </div>
  );
}
```

### Step 3: Configure Backend

Add the service mode configuration to your Spring Boot application:

```java
// In application.properties
service.mode.mode=springboot
service.mode.enable-runtime-switching=true
```

---

## 🧪 Testing the Rollback System

### 1. Test Service Switching

```bash
# Test TypeScript mode
curl http://localhost:3000/api/products

# Test Spring Boot mode
curl http://localhost:8080/api/products
```

### 2. Test Service Mode API

```bash
# Get current service mode info
curl http://localhost:8080/api/service-mode/info

# Switch service mode
curl -X POST "http://localhost:8080/api/service-mode/switch?mode=typescript"

# Health check
curl http://localhost:8080/api/service-mode/health
```

### 3. Test Fallback

1. Enable fallback in configuration
2. Stop Spring Boot service
3. Try to access products - should fallback to TypeScript

---

## 🚨 Emergency Rollback Procedures

### Scenario 1: Spring Boot Backend Fails

**Immediate Actions:**
1. Access the ServiceModeToggle component
2. Switch to TypeScript mode
3. Verify services are working

**Programmatic Rollback:**
```typescript
import { switchToTypeScript } from '@/services/serviceSelector';
switchToTypeScript();
```

### Scenario 2: TypeScript Services Fail

**Immediate Actions:**
1. Ensure Spring Boot backend is running
2. Switch to Spring Boot mode
3. Verify services are working

**Programmatic Rollback:**
```typescript
import { switchToSpringBoot } from '@/services/serviceSelector';
switchToSpringBoot();
```

### Scenario 3: Both Services Fail

**Recovery Steps:**
1. Check database connectivity
2. Verify environment variables
3. Restart services
4. Use health check endpoints
5. Check logs for errors

---

## 🔍 Debugging

### 1. Check Current Service Mode

```typescript
import { serviceModeDebug } from '@/services/serviceSelector';

console.log('Current mode:', serviceModeDebug.currentMode);
console.log('Is TypeScript:', serviceModeDebug.isTypeScript);
console.log('Is Spring Boot:', serviceModeDebug.isSpringBoot);
```

### 2. Service Health Check

```typescript
// Check Spring Boot health
fetch('http://localhost:8080/api/service-mode/health')
  .then(response => response.json())
  .then(health => console.log('Health:', health));

// Check TypeScript service (if running)
fetch('http://localhost:3000/api/products')
  .then(response => response.json())
  .then(products => console.log('TypeScript service working'));
```

### 3. Monitor Network Requests

Use browser dev tools to monitor which service endpoints are being called.

---

## 📊 Service Mode Comparison

| Feature | TypeScript Mode | Spring Boot Mode |
|---------|----------------|------------------|
| **Performance** | Direct DB access | REST API calls |
| **Scalability** | Limited | Enterprise-ready |
| **Security** | Client-side | Server-side |
| **Maintenance** | Simple | Complex |
| **Debugging** | Easy | Moderate |
| **Deployment** | Simple | Requires Java |
| **Database** | Direct access | JPA/Hibernate |
| **Real-time** | Supabase realtime | WebSocket support |

---

## 🎯 Best Practices

### 1. Development
- Use TypeScript mode for rapid development
- Use Spring Boot mode for production testing
- Test both modes before deployment

### 2. Production
- Default to Spring Boot mode
- Enable TypeScript fallback for reliability
- Monitor service health continuously

### 3. Configuration
- Use environment variables for mode selection
- Enable runtime switching for flexibility
- Document service mode requirements

### 4. Error Handling
- Implement proper error boundaries
- Log service mode switches
- Provide user feedback during switches

---

## 🚀 Advanced Features

### 1. Custom Service Selectors

Create specialized service selectors for different features:

```typescript
// billingServiceSelector.ts
export const billingServiceSelector = {
  getBillingData: currentMode === 'typescript' ? tsGetBilling : sbGetBilling,
  // ... billing-specific methods
};
```

### 2. Service Mode Hooks

Create React hooks for service mode management:

```typescript
// useServiceMode.ts
export function useServiceMode() {
  const [mode, setMode] = useState(getCurrentServiceMode());
  
  const switchMode = (newMode: ServiceMode) => {
    if (newMode === 'typescript') {
      switchToTypeScript();
    } else {
      switchToSpringBoot();
    }
  };
  
  return { mode, switchMode };
}
```

### 3. Service Mode Middleware

Implement middleware for automatic service selection:

```typescript
// serviceMiddleware.ts
export function serviceMiddleware(req: Request, res: Response, next: NextFunction) {
  const mode = getCurrentServiceMode();
  // Route request based on mode
  next();
}
```

---

## 📈 Monitoring and Analytics

### 1. Service Mode Metrics

Track service mode usage and performance:

```typescript
// analytics.ts
export function trackServiceModeUsage(mode: ServiceMode, operation: string) {
  // Send to analytics service
  analytics.track('service_mode_usage', {
    mode,
    operation,
    timestamp: Date.now()
  });
}
```

### 2. Performance Monitoring

Monitor response times for both services:

```typescript
// performance.ts
export function measureServicePerformance<T>(
  serviceCall: () => Promise<T>,
  serviceName: string
): Promise<T> {
  const start = performance.now();
  return serviceCall().finally(() => {
    const duration = performance.now() - start;
    console.log(`${serviceName} took ${duration}ms`);
  });
}
```

---

## 🎉 Conclusion

The rollback system provides:
- **Flexibility**: Switch between service modes as needed
- **Reliability**: Fallback support for production stability
- **Maintainability**: Centralized service management
- **Scalability**: Support for both development and production needs

Use this system to ensure your SynchroStore AI application remains operational under any circumstances!
