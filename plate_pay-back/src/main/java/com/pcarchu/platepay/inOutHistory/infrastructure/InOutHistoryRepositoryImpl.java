package com.pcarchu.platepay.inOutHistory.infrastructure;

import com.pcarchu.platepay.account.infrastructure.AccountRepositoryJpa;
import com.pcarchu.platepay.car.domain.entity.Car;
import com.pcarchu.platepay.inOutHistory.domain.entity.InOutHistory;
import com.pcarchu.platepay.inOutHistory.domain.repository.InOutHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class InOutHistoryRepositoryImpl implements InOutHistoryRepository {
    private final InOutHistoryRepositoryJpa inOutHistoryRepositoryJpa;

    @Override
    public Optional<InOutHistory> findByCarAndOutTimeIsNull(Car car) {
        return inOutHistoryRepositoryJpa.findByCarAndOutTimeIsNull(car);
    }
}
