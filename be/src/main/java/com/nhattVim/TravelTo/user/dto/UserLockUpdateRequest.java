package com.nhattVim.TravelTo.user.dto;

import jakarta.validation.constraints.NotNull;

public record UserLockUpdateRequest(
    @NotNull(message = "locked không được để trống")
    Boolean locked
) {}
