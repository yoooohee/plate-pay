package com.pcarchu.platepay.orderHistory.domain.repository;


import com.pcarchu.platepay.inOutHistory.domain.entity.InOutHistory;
import com.pcarchu.platepay.orderHistory.domain.entity.OrderHistory;

import java.util.Optional;

public interface OrderHistoryRepository {

    void save(OrderHistory orderHistory);
    Optional<Long> sumCostByInOutHistoryAndIsPaidFalse(Long inOutHistoryId);
}
