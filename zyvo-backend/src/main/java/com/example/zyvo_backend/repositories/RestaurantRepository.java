package com.example.zyvo_backend.repositories;

import com.example.zyvo_backend.models.Restaurant;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface RestaurantRepository extends MongoRepository<Restaurant, String> {
}
