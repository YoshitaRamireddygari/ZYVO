package com.example.zyvo_backend.dto;

import com.example.zyvo_backend.models.Role;
import lombok.Data;

@Data
public class RegisterRequest {
    private String name;
    private String email;
    private String password;
    private String phone;
    private String gender;
    private Role role;
    
    // Rider specific fields
    private String panCard;
    private String aadharNumber;
    private String drivingLicence;
    private String bikeName;
    private String numberPlate;
}
