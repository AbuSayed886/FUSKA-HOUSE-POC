package com.fuskahouse.service;

import com.fuskahouse.dto.ItemDto;
import com.fuskahouse.entity.Category;
import com.fuskahouse.entity.Item;
import com.fuskahouse.exception.ResourceNotFoundException;
import com.fuskahouse.repository.CategoryRepository;
import com.fuskahouse.repository.ItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ItemService {

    private final ItemRepository itemRepository;
    private final CategoryRepository categoryRepository;

    public List<ItemDto> getAllItems() {
        return itemRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<ItemDto> getAvailableItems() {
        return itemRepository.findByIsAvailableTrue().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public ItemDto createItem(ItemDto dto) {
        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + dto.getCategoryId()));

        Item item = Item.builder()
                .itemName(dto.getItemName())
                .category(category)
                .price(dto.getPrice())
                .isAvailable(dto.getIsAvailable() != null ? dto.getIsAvailable() : true)
                .build();

        return toDto(itemRepository.save(item));
    }

    public ItemDto updateItem(Long id, ItemDto dto) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found: " + id));

        if (dto.getItemName() != null) item.setItemName(dto.getItemName());
        if (dto.getPrice() != null) item.setPrice(dto.getPrice());
        if (dto.getIsAvailable() != null) item.setIsAvailable(dto.getIsAvailable());
        if (dto.getCategoryId() != null) {
            Category category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + dto.getCategoryId()));
            item.setCategory(category);
        }

        return toDto(itemRepository.save(item));
    }

    public void deleteItem(Long id) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found: " + id));
        item.setIsAvailable(false);
        itemRepository.save(item);
    }

    private ItemDto toDto(Item item) {
        return ItemDto.builder()
                .id(item.getId())
                .itemName(item.getItemName())
                .categoryId(item.getCategory().getId())
                .categoryName(item.getCategory().getCategoryName())
                .price(item.getPrice())
                .isAvailable(item.getIsAvailable())
                .build();
    }
}
