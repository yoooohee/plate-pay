package com.pcarchu.platepay.account.dto;

import lombok.Builder;
import lombok.Getter;

public class AccountRequestDto {

    @Builder
    @Getter
    public static class AccountNameRequestDto {
        private String newName;
    }
}
