package com.yolo.bringit.pcarchubank.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

public class BankResponseDto {

    @Builder
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class createAccountResponse {
        private String accountNo;
    }

    @Builder
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class getAccountSResponse {
        private String bankName;
        private String accountNo;
        private String accountBalance;
    }

    @Builder
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class getHistoriesResponse {
        private String transactionDate;
        private String transactionTime;
        private String transactionBalance;
        private String transactionAfterBalance;
        private String transactionSummary;
    }
}
