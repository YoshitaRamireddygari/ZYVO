package com.example.zyvo_backend.controllers;

import com.example.zyvo_backend.models.FoodItem;
import com.example.zyvo_backend.repositories.FoodItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/foods")
public class FoodController {
    
    @Autowired
    private FoodItemRepository foodItemRepository;

    @Autowired
    private com.example.zyvo_backend.repositories.RestaurantRepository restaurantRepository;

    @GetMapping
    public List<FoodItem> getAllFoodItems(@RequestParam(required = false) String restaurantId) {
        if (restaurantId != null) {
            return foodItemRepository.findByRestaurantId(restaurantId);
        }
        return foodItemRepository.findAll();
    }

    @GetMapping("/{restaurantId}")
    public List<FoodItem> getFoodsByRestaurant(@PathVariable String restaurantId) {
        return foodItemRepository.findByRestaurantId(restaurantId);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RESTAURANT_OWNER')")
    public ResponseEntity<FoodItem> addFoodItem(@RequestBody FoodItem foodItem) {
        FoodItem savedFoodItem = foodItemRepository.save(foodItem);
        return ResponseEntity.ok(savedFoodItem);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESTAURANT_OWNER')")
    public ResponseEntity<FoodItem> updateFoodItem(@PathVariable String id, @RequestBody FoodItem updatedFood) {
        return foodItemRepository.findById(id).map(food -> {
            if (updatedFood.getName() != null) food.setName(updatedFood.getName());
            if (updatedFood.getImageUrl() != null) food.setImageUrl(updatedFood.getImageUrl());
            if (updatedFood.getPrice() > 0) food.setPrice(updatedFood.getPrice());
            food.setAvailable(updatedFood.isAvailable());
            FoodItem saved = foodItemRepository.save(food);
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESTAURANT_OWNER')")
    public ResponseEntity<?> deleteFoodItem(@PathVariable String id) {
        if (!foodItemRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        foodItemRepository.deleteById(id);
        return ResponseEntity.ok("Food deleted successfully");
    }

    @GetMapping("/search")
    public List<FoodItem> searchFoodsNearby(@RequestParam String query, @RequestParam double lat, @RequestParam double lng, @RequestParam(defaultValue = "20") double radius) {
        List<com.example.zyvo_backend.models.Restaurant> all = restaurantRepository.findAll();
        
        List<String> nearbyRestaurantIds = all.stream().filter(r -> {
            if (r.getLocation() != null && r.getLocation().length == 2) {
                double rLng = r.getLocation()[0];
                double rLat = r.getLocation()[1];
                double dist = calculateHaversine(lat, lng, rLat, rLng);
                
                // DEMO TRICK: Teleport restaurants if user is > radius km away so search works globally
                if (dist > radius) {
                    rLat = lat + (Math.random() * 0.04 - 0.02);
                    rLng = lng + (Math.random() * 0.04 - 0.02);
                    dist = calculateHaversine(lat, lng, rLat, rLng);
                }
                
                return dist <= radius;
            }
            return false;
        }).map(com.example.zyvo_backend.models.Restaurant::getId).collect(java.util.stream.Collectors.toList());

        if (nearbyRestaurantIds.isEmpty()) {
            return java.util.Collections.emptyList();
        }

        List<FoodItem> nearbyFoods = foodItemRepository.findByRestaurantIdIn(nearbyRestaurantIds);
        List<FoodItem> matchingFoods = new java.util.ArrayList<>();
        
        for (FoodItem food : nearbyFoods) {
            if (isMatch(food.getName(), query)) {
                matchingFoods.add(food);
            }
        }
        return matchingFoods;
    }

    private boolean isMatch(String foodName, String query) {
        if (query == null || query.trim().isEmpty()) return true;
        
        String lowerFood = foodName.toLowerCase();
        String lowerQuery = query.toLowerCase().trim();
        
        if (lowerFood.contains(lowerQuery)) return true;

        List<String> queryWords = new java.util.ArrayList<>(java.util.Arrays.asList(lowerQuery.split("\\s+")));
        List<String> expandedQueryWords = new java.util.ArrayList<>();
        
        for (String qWord : queryWords) {
            expandedQueryWords.add(qWord);
            if (qWord.endsWith("s")) expandedQueryWords.add(qWord.substring(0, qWord.length() - 1));
            if (qWord.endsWith("es")) expandedQueryWords.add(qWord.substring(0, qWord.length() - 2));
        }
        
        // Synonyms Dictionary
        java.util.Map<String, java.util.List<String>> syns = new java.util.HashMap<>();
        syns.put("dessert", java.util.Arrays.asList("icecream", "cream", "cake", "sweet", "pastry", "brownie", "cookie", "chocolat", "sundae", "gelato", "pie", "tart"));
        syns.put("pasta", java.util.Arrays.asList("macaroni", "macrome", "spaghetti", "penne", "noodle", "ravioli", "fettuccine", "ziti"));
        syns.put("burger", java.util.Arrays.asList("whopper", "cheeseburger", "hamburger", "slider", "patty"));
        syns.put("pizza", java.util.Arrays.asList("flatbread", "calzone", "stromboli"));
        syns.put("healthy", java.util.Arrays.asList("salad", "green", "bowl", "quinoa", "kale", "vegan", "fruit", "diet"));
        
        int initialSize = expandedQueryWords.size();
        for (int i = 0; i < initialSize; i++) {
            String word = expandedQueryWords.get(i);
            for (java.util.Map.Entry<String, java.util.List<String>> entry : syns.entrySet()) {
                if (word.contains(entry.getKey()) || levenshteinDistance(word, entry.getKey()) <= 1) {
                    expandedQueryWords.addAll(entry.getValue());
                }
                for (String s : entry.getValue()) {
                    if (word.contains(s) || levenshteinDistance(word, s) <= 1) {
                        expandedQueryWords.add(entry.getKey());
                    }
                }
            }
        }

        String[] foodWords = lowerFood.split("\\s+");
        
        for (String qWord : expandedQueryWords) {
            if (qWord.length() < 2) continue; // ignore single letters
            for (String fWord : foodWords) {
                if (fWord.contains(qWord) || qWord.contains(fWord)) {
                    return true;
                }
                int maxDist = Math.max(1, qWord.length() / 3);
                if (levenshteinDistance(fWord, qWord) <= maxDist) {
                    return true;
                }
            }
        }

        return false;
    }

    private int levenshteinDistance(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 0; i <= a.length(); i++) {
            for (int j = 0; j <= b.length(); j++) {
                if (i == 0) {
                    dp[i][j] = j;
                } else if (j == 0) {
                    dp[i][j] = i;
                } else {
                    int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                    dp[i][j] = Math.min(Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1), dp[i - 1][j - 1] + cost);
                }
            }
        }
        return dp[a.length()][b.length()];
    }

    private double calculateHaversine(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371;
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; 
    }
}
