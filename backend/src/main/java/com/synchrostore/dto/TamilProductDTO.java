package com.synchrostore.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TamilProductDTO {
    private String id;
    private String name;
    private String nameTamil;
    private String description;
    private String descriptionTamil;
    private BigDecimal price;
    private String category;
    private String categoryTamil;
    private String image;
    private Boolean isActive;
}
