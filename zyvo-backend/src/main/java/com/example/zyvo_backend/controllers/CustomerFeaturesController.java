package com.example.zyvo_backend.controllers;

import com.example.zyvo_backend.models.Address;
import com.example.zyvo_backend.models.Coupon;
import com.example.zyvo_backend.models.Review;
import com.example.zyvo_backend.models.User;
import com.example.zyvo_backend.repositories.CouponRepository;
import com.example.zyvo_backend.repositories.ReviewRepository;
import com.example.zyvo_backend.repositories.UserRepository;
import com.example.zyvo_backend.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/customer")
@PreAuthorize("hasRole('CUSTOMER')")
public class CustomerFeaturesController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private CouponRepository couponRepository;

    @PostMapping("/favorites/{restaurantId}")
    public ResponseEntity<?> toggleFavorite(@PathVariable String restaurantId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();

        User user = userRepository.findById(userDetails.getId()).orElse(null);
        if (user != null) {
            if (user.getFavoriteRestaurants().contains(restaurantId)) {
                user.getFavoriteRestaurants().remove(restaurantId);
            } else {
                user.getFavoriteRestaurants().add(restaurantId);
            }
            userRepository.save(user);
        }
        return ResponseEntity.ok(user.getFavoriteRestaurants());
    }

    @PostMapping("/addresses")
    public ResponseEntity<?> addAddress(@RequestBody Address address) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();

        User user = userRepository.findById(userDetails.getId()).orElse(null);
        if (user != null) {
            user.getSavedAddresses().add(address);
            userRepository.save(user);
        }
        return ResponseEntity.ok(user.getSavedAddresses());
    }

    @PostMapping("/reviews")
    public ResponseEntity<?> addReview(@RequestBody Review review) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();

        review.setUserId(userDetails.getId());
        review.setTimestamp(LocalDateTime.now());
        Review saved = reviewRepository.save(review);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/coupons/validate/{code}")
    public ResponseEntity<?> validateCoupon(@PathVariable String code) {
        Coupon coupon = couponRepository.findByCode(code).orElse(null);
        if (coupon != null && coupon.isActive()) {
            return ResponseEntity.ok(coupon);
        }
        return ResponseEntity.badRequest().body("Invalid or expired coupon");
    }
}
