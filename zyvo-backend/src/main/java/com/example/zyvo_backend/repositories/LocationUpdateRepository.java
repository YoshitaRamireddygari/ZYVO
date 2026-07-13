package com.example.zyvo_backend.repositories;

import com.example.zyvo_backend.models.LocationUpdate;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface LocationUpdateRepository extends MongoRepository<LocationUpdate, String> {
    Optional<LocationUpdate> findTopByRiderIdOrderByTimestampDesc(String riderId);
}
