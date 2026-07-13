package com.example.zyvo_backend.controllers;

import com.example.zyvo_backend.dto.AuthRequest;
import com.example.zyvo_backend.dto.AuthResponse;
import com.example.zyvo_backend.dto.RegisterRequest;
import com.example.zyvo_backend.models.User;
import com.example.zyvo_backend.repositories.UserRepository;
import com.example.zyvo_backend.security.JwtUtil;
import com.example.zyvo_backend.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.example.zyvo_backend.dto.RegisterOwnerRequest;
import com.example.zyvo_backend.models.Restaurant;
import com.example.zyvo_backend.repositories.RestaurantRepository;

@RestController
@RequestMapping("/auth")
public class AuthController {
    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;
    
    @Autowired
    RestaurantRepository restaurantRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody AuthRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtil.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        String role = userDetails.getAuthorities().iterator().next().getAuthority();

        return ResponseEntity.ok(new AuthResponse(jwt, userDetails.getId(), userDetails.getUsername(), userDetails.getName(), role));
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequest signUpRequest) {
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            return ResponseEntity.badRequest().body("Error: Email is already in use!");
        }

        User user = new User();
        user.setName(signUpRequest.getName());
        user.setEmail(signUpRequest.getEmail());
        user.setPhone(signUpRequest.getPhone());
        user.setGender(signUpRequest.getGender());
        user.setPassword(encoder.encode(signUpRequest.getPassword()));
        
        // Ensure role defaults to CUSTOMER if not provided
        if(signUpRequest.getRole() == null) {
            user.setRole(com.example.zyvo_backend.models.Role.CUSTOMER);
        } else {
            user.setRole(signUpRequest.getRole());
            
            // If they are registering as a Rider, map the KYC/Vehicle details
            if (signUpRequest.getRole() == com.example.zyvo_backend.models.Role.RIDER) {
                user.setPanCard(signUpRequest.getPanCard());
                user.setAadharNumber(signUpRequest.getAadharNumber());
                user.setDrivingLicence(signUpRequest.getDrivingLicence());
                user.setBikeName(signUpRequest.getBikeName());
                user.setNumberPlate(signUpRequest.getNumberPlate());
            }
        }

        userRepository.save(user);

        return ResponseEntity.ok("User registered successfully!");
    }

    @PostMapping("/register-owner")
    public ResponseEntity<?> registerOwner(@RequestBody RegisterOwnerRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            return ResponseEntity.badRequest().body("Error: Email is already in use!");
        }

        // 1. Create User
        User user = new User();
        user.setName(req.getName());
        user.setEmail(req.getEmail());
        user.setPhone(req.getPhone());
        user.setGender(req.getGender());
        user.setPassword(encoder.encode(req.getPassword()));
        user.setRole(com.example.zyvo_backend.models.Role.RESTAURANT_OWNER);
        
        User savedUser = userRepository.save(user);

        // 2. Create Restaurant
        Restaurant restaurant = new Restaurant();
        restaurant.setName(req.getRestaurantName());
        restaurant.setAddress(req.getRestaurantAddress());
        restaurant.setLocation(new double[]{req.getLng(), req.getLat()});
        restaurant.setRating(0.0);
        restaurant.setOwnerId(savedUser.getId());
        
        restaurantRepository.save(restaurant);

        return ResponseEntity.ok("Owner and Restaurant registered successfully!");
    }
}
