package com.example.zyvo_backend.repositories;

import com.example.zyvo_backend.models.Order;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface OrderRepository extends MongoRepository<Order, String> {
    List<Order> findByCustomerId(String customerId);
    List<Order> findByRiderId(String riderId);
    List<Order> findByStatus(com.example.zyvo_backend.models.OrderStatus status);
    List<Order> findByRiderIdAndStatusIn(String riderId, List<com.example.zyvo_backend.models.OrderStatus> statuses);
    List<Order> findByRiderIdAndStatus(String riderId, com.example.zyvo_backend.models.OrderStatus status);
}
