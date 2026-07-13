package com.example.zyvo_backend.repositories;

import com.example.zyvo_backend.models.FoodItem;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface FoodItemRepository extends MongoRepository<FoodItem, String> {
    List<FoodItem> findByRestaurantId(String restaurantId);
    List<FoodItem> findByRestaurantIdIn(List<String> restaurantIds);
    List<FoodItem> findByRestaurantIdInAndNameContainingIgnoreCase(List<String> restaurantIds, String name);
}
