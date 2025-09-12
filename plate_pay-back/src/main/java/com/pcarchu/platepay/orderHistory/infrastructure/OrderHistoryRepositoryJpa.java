package com.pcarchu.platepay.orderHistory.infrastructure;

import com.pcarchu.platepay.car.domain.entity.Car;
import com.pcarchu.platepay.orderHistory.domain.entity.OrderHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OrderHistoryRepositoryJpa extends JpaRepository<OrderHistory, Long> {
    Optional<Long> sumCostByInOutHistoryAndIsPaidFalse(Long inOutHistoryId);
}
