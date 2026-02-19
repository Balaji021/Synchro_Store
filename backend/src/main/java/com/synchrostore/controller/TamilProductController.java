package com.synchrostore.controller;

import com.synchrostore.dto.TamilProductDTO;
import com.synchrostore.service.TamilProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tamil-products")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173", "http://localhost:8080", "http://127.0.0.1:64743"})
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
    public ResponseEntity<TamilProductDTO> createTamilProduct(@RequestBody TamilProductDTO tamilProductDTO) {
        return ResponseEntity.ok(tamilProductService.createTamilProduct(tamilProductDTO));
    }
}
