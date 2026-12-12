package com.festivalflow.security;

public record AuthenticatedUser(
        String userId,
        String username,
        String fullName,
        String role
) {}
