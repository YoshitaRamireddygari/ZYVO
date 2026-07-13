package com.example.zyvo_backend.repositories;

import com.example.zyvo_backend.models.ActiveRoute;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface ActiveRouteRepository extends MongoRepository<ActiveRoute, String> {
    Optional<ActiveRoute> findByRiderId(String riderId);
}
