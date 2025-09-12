package com.pcarchu.platepay.orderHistory.infrastructure;

import com.pcarchu.platepay.orderHistory.domain.entity.OrderHistory;
import com.pcarchu.platepay.orderHistory.domain.repository.OrderHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class OrderHistoryRepositoryImpl implements OrderHistoryRepository {

    private final OrderHistoryRepositoryJpa orderHistoryRepositoryJpa;

    @Override
    public void save(OrderHistory orderHistory) { orderHistoryRepositoryJpa.save(orderHistory); }

    @Override
    public Optional<Long> sumCostByInOutHistoryAndIsPaidFalse(Long inOutHistoryId) { return orderHistoryRepositoryJpa.sumCostByInOutHistoryAndIsPaidFalse(inOutHistoryId); }
}
