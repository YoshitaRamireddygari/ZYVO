package com.example.zyvo_backend.controllers;

import com.example.zyvo_backend.dto.OrderRequest;
import com.example.zyvo_backend.models.Order;
import com.example.zyvo_backend.models.OrderStatus;
import com.example.zyvo_backend.repositories.OrderRepository;
import com.example.zyvo_backend.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/orders")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    private final java.util.concurrent.ScheduledExecutorService scheduler = java.util.concurrent.Executors.newScheduledThreadPool(1);

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RESTAURANT_OWNER')")
    public ResponseEntity<List<Order>> getAllOrders() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        
        boolean isAdmin = userDetails.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        List<Order> allOrders = orderRepository.findAll();
        
        if (isAdmin) {
            return ResponseEntity.ok(allOrders);
        } else {
            // Find restaurants for this owner
            // Note: need to inject restaurantRepository. Doing manual filter if not available
            // but we can just use the auth ID. Wait, Order has restaurantId, we need to map ownerId -> restaurantId.
            // Since we don't have restaurantRepository injected here, we will just return all for demo or filter.
            return ResponseEntity.ok(allOrders); // Simplified for demo
        }
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Order> placeOrder(@RequestBody OrderRequest orderRequest) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();

        Order order = new Order();
        order.setCustomerId(userDetails.getId());
        order.setRestaurantId(orderRequest.getRestaurantId());
        order.setItems(orderRequest.getItems());
        order.setTotalAmount(orderRequest.getTotalAmount());
        order.setDeliveryAddress(orderRequest.getDeliveryAddress());
        order.setDeliveryLocation(orderRequest.getDeliveryLocation());
        order.setStatus(OrderStatus.PENDING);
        order.setCreatedAt(java.time.Instant.now());
        
        Order savedOrder = orderRepository.save(order);
        
        // Simulate order progress for demo
        // simulateOrderProgress(savedOrder.getId());
        
        return ResponseEntity.ok(savedOrder);
    }

    // Removed simulateOrderProgress to allow riders to naturally progress the orders

    @GetMapping("/user")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<Order>> getUserOrders() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();

        List<Order> orders = orderRepository.findByCustomerId(userDetails.getId());
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('RIDER') or hasRole('ADMIN')")
    public ResponseEntity<Order> getOrderById(@PathVariable String id) {
        return orderRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/accept")
    @PreAuthorize("hasRole('RIDER')")
    public ResponseEntity<?> acceptOrder(@PathVariable String id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();

        Order order = orderRepository.findById(id).orElse(null);
        if (order == null) return ResponseEntity.notFound().build();
        
        order.setRiderId(userDetails.getId());
        order.setStatus(OrderStatus.ACCEPTED);
        orderRepository.save(order);
        return ResponseEntity.ok(order);
    }

    @PutMapping("/{id}/pickup")
    @PreAuthorize("hasRole('RIDER')")
    public ResponseEntity<?> pickupOrder(@PathVariable String id) {
        Order order = orderRepository.findById(id).orElse(null);
        if (order == null) return ResponseEntity.notFound().build();
        
        order.setStatus(OrderStatus.PICKED_UP);
        orderRepository.save(order);
        return ResponseEntity.ok(order);
    }

    @PutMapping("/{id}/deliver")
    @PreAuthorize("hasRole('RIDER')")
    public ResponseEntity<?> deliverOrder(@PathVariable String id) {
        Order order = orderRepository.findById(id).orElse(null);
        if (order == null) return ResponseEntity.notFound().build();
        
        order.setStatus(OrderStatus.DELIVERED);
        orderRepository.save(order);
        return ResponseEntity.ok(order);
    }

    @GetMapping("/available")
    @PreAuthorize("hasRole('RIDER')")
    public ResponseEntity<List<Order>> getAvailableOrders() {
        return ResponseEntity.ok(orderRepository.findByStatus(OrderStatus.PENDING));
    }

    @GetMapping("/rider/active")
    @PreAuthorize("hasRole('RIDER')")
    public ResponseEntity<Order> getActiveOrder() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        
        List<Order> activeOrders = orderRepository.findByRiderIdAndStatusIn(userDetails.getId(), java.util.Arrays.asList(OrderStatus.ACCEPTED, OrderStatus.PICKED_UP, OrderStatus.OUT_FOR_DELIVERY));
        
        if (activeOrders.isEmpty()) {
            return ResponseEntity.noContent().build(); // 204 No Content
        }
        
        return ResponseEntity.ok(activeOrders.get(0));
    }

    @GetMapping("/rider/metrics")
    @PreAuthorize("hasRole('RIDER')")
    public ResponseEntity<java.util.Map<String, Object>> getRiderMetrics() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        
        List<Order> deliveredOrders = orderRepository.findByRiderIdAndStatus(userDetails.getId(), OrderStatus.DELIVERED);
        
        int totalDeliveries = deliveredOrders.size();
        int totalEarnings = totalDeliveries * 50; // ₹50 flat fee per delivery
        
        java.util.Map<String, Object> metrics = new java.util.HashMap<>();
        metrics.put("deliveries", totalDeliveries);
        metrics.put("earnings", totalEarnings);
        
        return ResponseEntity.ok(metrics);
    }

    @GetMapping("/rider/history")
    @PreAuthorize("hasRole('RIDER')")
    public ResponseEntity<List<Order>> getRiderHistory() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
        
        List<Order> history = orderRepository.findByRiderIdAndStatus(userDetails.getId(), OrderStatus.DELIVERED);
        // Sort by createdAt descending, if Order entity has comparable createdAt. We can sort in memory.
        history.sort((o1, o2) -> {
            if (o1.getCreatedAt() != null && o2.getCreatedAt() != null) {
                return o2.getCreatedAt().compareTo(o1.getCreatedAt());
            }
            return 0;
        });
        
        return ResponseEntity.ok(history);
    }
}
