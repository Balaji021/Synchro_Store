package com.synchrostore.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductDTO {
    private String id;
    private String name;
    private String code;
    private String description;
    private BigDecimal price;
    private String category;
    private String image;
    private Boolean isActive;
}
