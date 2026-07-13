package com.example.zyvo_backend.repositories;
import com.example.zyvo_backend.models.Review;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
public interface ReviewRepository extends MongoRepository<Review, String> {
    List<Review> findByTargetId(String targetId);
}
