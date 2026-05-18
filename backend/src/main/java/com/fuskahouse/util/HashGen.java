package com.fuskahouse.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class HashGen {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        System.out.println("admin123   -> " + encoder.encode("admin123"));
        System.out.println("cashier123 -> " + encoder.encode("cashier123"));
        System.out.println("kitchen123 -> " + encoder.encode("kitchen123"));
    }
}
