package com.example.zyvo_backend.repositories;

import com.example.zyvo_backend.models.Role;
import com.example.zyvo_backend.models.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;
import java.util.List;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
    List<User> findByRole(Role role);
    Boolean existsByEmail(String email);
}
