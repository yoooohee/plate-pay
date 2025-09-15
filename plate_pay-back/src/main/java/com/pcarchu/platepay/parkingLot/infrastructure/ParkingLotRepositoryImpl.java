package com.pcarchu.platepay.parkingLot.infrastructure;

import java.util.List;

import org.springframework.stereotype.Repository;

import com.pcarchu.platepay.car.domain.entity.Car;
import com.pcarchu.platepay.parkingLot.domain.repository.ParkingLotRepository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class ParkingLotRepositoryImpl implements ParkingLotRepository {

	private final ParkingLotRepositoryQueryDsl parkingLotRepositoryQueryDsl;

	@Override
	public List<Car> findActiveCarsByParkingLotAndPlateNum(Long parkingLotUid, String plateNum) {
		return parkingLotRepositoryQueryDsl.findActiveCarsByParkingLotAndPlateNum(parkingLotUid, plateNum);
	}
}
