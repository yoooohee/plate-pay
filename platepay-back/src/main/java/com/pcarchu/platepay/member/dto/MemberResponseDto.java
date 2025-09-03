package com.pcarchu.platepay.member.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

public class MemberResponseDto {
    @Builder
    @Getter
    @AllArgsConstructor
    public static class MemberInfo {
        private String name;
        private String email;
    }
}
