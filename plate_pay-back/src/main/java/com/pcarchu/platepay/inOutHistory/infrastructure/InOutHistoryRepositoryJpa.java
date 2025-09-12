package com.pcarchu.platepay.inOutHistory.infrastructure;

import com.pcarchu.platepay.car.domain.entity.Car;
import com.pcarchu.platepay.inOutHistory.domain.entity.InOutHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface InOutHistoryRepositoryJpa extends JpaRepository<InOutHistory, Long> {
    Optional<InOutHistory> findByCarAndOutTimeIsNull(Car car);
}
