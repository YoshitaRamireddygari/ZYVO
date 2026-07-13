package com.example.zyvo_backend.models;

import lombok.Data;

@Data
public class Address {
    private String label; // Home, Work, etc.
    private String street;
    private String city;
    private String state;
    private String zipCode;
}
