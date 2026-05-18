package com.fuskahouse.repository;

import com.fuskahouse.entity.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ItemRepository extends JpaRepository<Item, Long> {
    List<Item> findByIsAvailableTrue();
    List<Item> findByCategoryId(Long categoryId);
    List<Item> findByCategoryIdAndIsAvailableTrue(Long categoryId);
}
