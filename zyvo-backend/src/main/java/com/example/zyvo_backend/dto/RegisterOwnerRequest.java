package com.example.zyvo_backend.dto;

import lombok.Data;

@Data
public class RegisterOwnerRequest {
    private String name;
    private String email;
    private String password;
    private String phone;
    private String gender;
    private String restaurantName;
    private String restaurantAddress;
    private double lat;
    private double lng;
}
