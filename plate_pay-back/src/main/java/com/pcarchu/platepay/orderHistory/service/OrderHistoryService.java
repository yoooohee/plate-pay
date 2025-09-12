package com.pcarchu.platepay.orderHistory.service;

import com.pcarchu.platepay.member.domain.entity.Member;
import com.pcarchu.platepay.orderHistory.dto.OrderHistoryRequestDto;

public interface OrderHistoryService {
    void addOrderHistory(Member loginMember, OrderHistoryRequestDto.addOrderHistoryRequestDto requestDto);
}
