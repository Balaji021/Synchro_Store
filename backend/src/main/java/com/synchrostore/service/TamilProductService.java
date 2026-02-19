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
    
    public List<String> getAllTamilCategories() {
        return tamilProductRepository.findActiveTamilCategories();
    }
    
    public TamilProductDTO createTamilProduct(TamilProductDTO tamilProductDTO) {
        TamilProduct product = new TamilProduct();
        product.setId(tamilProductDTO.getId());
        product.setName(tamilProductDTO.getName());
        product.setNameTamil(tamilProductDTO.getNameTamil());
        product.setDescription(tamilProductDTO.getDescription());
        product.setDescriptionTamil(tamilProductDTO.getDescriptionTamil());
        product.setPrice(tamilProductDTO.getPrice());
        product.setCategory(tamilProductDTO.getCategory());
        product.setCategoryTamil(tamilProductDTO.getCategoryTamil());
        product.setImage(tamilProductDTO.getImage());
        product.setIsActive(tamilProductDTO.getIsActive());
        
        TamilProduct savedProduct = tamilProductRepository.save(product);
        return convertToDTO(savedProduct);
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
}
