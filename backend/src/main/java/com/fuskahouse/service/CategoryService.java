package com.fuskahouse.service;

import com.fuskahouse.dto.CategoryDto;
import com.fuskahouse.entity.Category;
import com.fuskahouse.exception.ResourceNotFoundException;
import com.fuskahouse.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public List<CategoryDto> getAllCategories() {
        return categoryRepository.findByIsActiveTrue().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public CategoryDto createCategory(CategoryDto dto) {
        Category category = Category.builder()
                .categoryName(dto.getCategoryName())
                .isActive(true)
                .build();
        return toDto(categoryRepository.save(category));
    }

    public CategoryDto updateCategory(Long id, CategoryDto dto) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
        category.setCategoryName(dto.getCategoryName());
        if (dto.getIsActive() != null) category.setIsActive(dto.getIsActive());
        return toDto(categoryRepository.save(category));
    }

    private CategoryDto toDto(Category category) {
        return CategoryDto.builder()
                .id(category.getId())
                .categoryName(category.getCategoryName())
                .isActive(category.getIsActive())
                .build();
    }
}
