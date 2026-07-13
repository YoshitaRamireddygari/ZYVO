package com.example.zyvo_backend.repositories;
import com.example.zyvo_backend.models.Coupon;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;
public interface CouponRepository extends MongoRepository<Coupon, String> {
    Optional<Coupon> findByCode(String code);
}
