package com.example.zyvo_backend.controllers;

import com.example.zyvo_backend.models.FoodItem;
import com.example.zyvo_backend.models.Restaurant;
import com.example.zyvo_backend.models.User;
import com.example.zyvo_backend.models.Role;
import com.example.zyvo_backend.repositories.FoodItemRepository;
import com.example.zyvo_backend.repositories.RestaurantRepository;
import com.example.zyvo_backend.repositories.UserRepository;
import com.example.zyvo_backend.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/restaurants")
public class RestaurantController {
    
    @Autowired
    private RestaurantRepository restaurantRepository;
    
    @Autowired
    private FoodItemRepository foodItemRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping
    public List<Restaurant> getAllRestaurants() {
        return restaurantRepository.findAll();
    }

    @GetMapping("/nearby")
    public List<Restaurant> getNearbyRestaurants(@RequestParam double lat, @RequestParam double lng, @RequestParam(defaultValue = "20") double radius) {
        List<Restaurant> all = restaurantRepository.findAll();
        
        return all.stream().map(r -> {
            if (r.getLocation() != null && r.getLocation().length == 2) {
                double rLng = r.getLocation()[0];
                double rLat = r.getLocation()[1];
                double dist = calculateHaversine(lat, lng, rLat, rLng);
                
                // DEMO TRICK: If the real user is > radius km away from the seeded NYC restaurants, 
                // "teleport" the restaurants in-memory to be within a few kilometers of the user's real location!
                if (dist > radius) {
                    rLat = lat + (Math.random() * 0.04 - 0.02); // +/- ~2km
                    rLng = lng + (Math.random() * 0.04 - 0.02);
                    r.setLocation(new double[]{rLng, rLat});
                    dist = calculateHaversine(lat, lng, rLat, rLng);
                }
                
                r.setDistance(dist);
            } else {
                r.setDistance(999.0);
            }
            return r;
        })
        .filter(r -> r.getDistance() <= radius)
        .sorted(Comparator.comparing(Restaurant::getDistance))
        .collect(Collectors.toList());
    }

    @GetMapping("/my-restaurant")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public ResponseEntity<Restaurant> getMyRestaurant() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        
        // Find the restaurant matching the ownerId
        Restaurant restaurant = restaurantRepository.findAll().stream()
                .filter(r -> userDetails.getId().equals(r.getOwnerId()))
                .findFirst()
                .orElse(null);
                
        if (restaurant == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(restaurant);
    }

    @PutMapping("/my-restaurant")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public ResponseEntity<Restaurant> updateMyRestaurant(@RequestBody Restaurant updatedRest) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        
        Restaurant restaurant = restaurantRepository.findAll().stream()
                .filter(r -> userDetails.getId().equals(r.getOwnerId()))
                .findFirst()
                .orElse(null);
                
        if (restaurant == null) {
            restaurant = new Restaurant();
            restaurant.setOwnerId(userDetails.getId());
            restaurant.setRating(0.0); // Default rating for new restaurants
        }

        
        if (updatedRest.getName() != null) restaurant.setName(updatedRest.getName());
        if (updatedRest.getAddress() != null) restaurant.setAddress(updatedRest.getAddress());
        if (updatedRest.getImageUrl() != null) restaurant.setImageUrl(updatedRest.getImageUrl());
        if (updatedRest.getLocation() != null && updatedRest.getLocation().length == 2) {
            restaurant.setLocation(updatedRest.getLocation());
        }
        
        return ResponseEntity.ok(restaurantRepository.save(restaurant));
    }

    private double calculateHaversine(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Radius of the earth in km
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; 
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Restaurant> addRestaurant(@RequestBody Restaurant restaurant) {
        Restaurant savedRestaurant = restaurantRepository.save(restaurant);
        return ResponseEntity.ok(savedRestaurant);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteRestaurant(@PathVariable String id) {
        if (!restaurantRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        restaurantRepository.deleteById(id);
        return ResponseEntity.ok("Restaurant deleted successfully");
    }

    @PostMapping("/seed")
    public ResponseEntity<?> seedDatabase() {
        // Clear existing mock data
        restaurantRepository.deleteAll();
        foodItemRepository.deleteAll();
        
        // Remove existing owners and admins
        List<User> existingOwners = userRepository.findByRole(Role.RESTAURANT_OWNER);
        List<User> existingAdmins = userRepository.findByRole(Role.ADMIN);
        userRepository.deleteAll(existingOwners);
        userRepository.deleteAll(existingAdmins);

        // Create Admin User
        User adminUser = new User();
        adminUser.setName("Zyvo System Admin");
        adminUser.setEmail("admin@zyvo.com");
        adminUser.setPassword(passwordEncoder.encode("admin123"));
        adminUser.setRole(Role.ADMIN);
        userRepository.save(adminUser);

        // Create Pizza Hut Owner
        User pizzaHutOwner = new User();
        pizzaHutOwner.setName("Pizza Hut Admin");
        pizzaHutOwner.setEmail("owner@pizzahut.com");
        pizzaHutOwner.setPassword(passwordEncoder.encode("password123"));
        pizzaHutOwner.setRole(Role.RESTAURANT_OWNER);
        pizzaHutOwner = userRepository.save(pizzaHutOwner);

        // 1. Pizza Hut
        Restaurant r1 = new Restaurant();
        r1.setName("Pizza Hut");
        r1.setAddress("123 Main St");
        r1.setRating(4.5);
        r1.setLocation(new double[]{-73.985130, 40.758896}); // lng, lat
        r1.setOwnerId(pizzaHutOwner.getId()); // Link to owner!
        r1 = restaurantRepository.save(r1);
        
        FoodItem f1 = new FoodItem(); f1.setRestaurantId(r1.getId()); f1.setName("Pepperoni Pizza"); f1.setPrice(300); f1.setAvailable(true);
        FoodItem f2 = new FoodItem(); f2.setRestaurantId(r1.getId()); f2.setName("Cheese Stuffed Crust"); f2.setPrice(350); f2.setAvailable(true);
        foodItemRepository.saveAll(Arrays.asList(f1, f2));

        // Create Burger King Owner
        User bkOwner = new User();
        bkOwner.setName("Burger King Admin");
        bkOwner.setEmail("owner@burgerking.com");
        bkOwner.setPassword(passwordEncoder.encode("password123"));
        bkOwner.setRole(Role.RESTAURANT_OWNER);
        bkOwner = userRepository.save(bkOwner);

        // 2. Burger King
        Restaurant r2 = new Restaurant();
        r2.setName("Burger King");
        r2.setAddress("456 Elm St");
        r2.setRating(4.2);
        r2.setLocation(new double[]{-73.990000, 40.750000}); // lng, lat
        r2.setOwnerId(bkOwner.getId()); // Link to owner!
        r2 = restaurantRepository.save(r2);
        
        FoodItem f3 = new FoodItem(); f3.setRestaurantId(r2.getId()); f3.setName("Whopper Burger"); f3.setPrice(250); f3.setAvailable(true);
        FoodItem f4 = new FoodItem(); f4.setRestaurantId(r2.getId()); f4.setName("Cheese Burger"); f4.setPrice(120); f4.setAvailable(true);
        foodItemRepository.saveAll(Arrays.asList(f3, f4));

        return ResponseEntity.ok("Database seeded successfully with Restaurants, Menus, and Owners!");
    }
}
