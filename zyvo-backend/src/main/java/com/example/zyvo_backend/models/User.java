package com.example.zyvo_backend.models;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;
import java.util.ArrayList;

@Data
@Document(collection = "users")
public class User {
    @Id
    private String id;
    private String name;
    private String email;
    private String password;
    private String phone;
    private String gender;
    private Role role;
    
    // Rider specific KYC and Vehicle details
    private String panCard;
    private String aadharNumber;
    private String drivingLicence;
    private String bikeName;
    private String numberPlate;
    
    private List<String> favoriteRestaurants = new ArrayList<>();
    private List<Address> savedAddresses = new ArrayList<>();
}
