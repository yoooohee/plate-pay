package com.pcarchu.platepay.account.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

public class AccountResponseDto {

    @Builder
    @Getter
    @AllArgsConstructor
    public static class AccountInfo {
        private Long accountId;
        private String bankName;
        private String accountName;
        private String accountNo;
        private boolean isMain;
    }
}
