package com.pcarchu.platepay.inOutHistory.domain.repository;

import com.pcarchu.platepay.car.domain.entity.Car;
import com.pcarchu.platepay.inOutHistory.domain.entity.InOutHistory;

import java.util.List;
import java.util.Optional;

public interface InOutHistoryRepository {
    Optional<InOutHistory> findByCarAndOutTimeIsNull(Car car);
    Optional<InOutHistory> save(InOutHistory inOutHistory);
}
